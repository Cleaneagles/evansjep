import { cookies } from "next/headers";
import { gate, readJson, reply } from "@/lib/appwrite/http";
import { loginAccount, otpDirectoryUser, publicAccount, revokeOtpSession, SESSION_COOKIE, storeSession } from "@/lib/appwrite/server";
import { otpIdentity } from "@/lib/appwrite/otp-review";
import { createOtpCoordinator } from "@/lib/appwrite/otp-challenge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const coordinator = createOtpCoordinator();
const pendingCookie = "ej_otp_pending";
const pendingPath = "/api/member/otp-review";
const dependencies = {
  lookup: (identity: { userId: string }) => otpDirectoryUser(identity.userId),
  issue: (identity: { userId: string; email: string }) => publicAccount().createEmailToken({ userId: identity.userId, email: identity.email }),
  exchange: (tokenId: string, code: string) => loginAccount().createSession({ tokenId, secret: code }),
  discard: (session: { secret: string }) => revokeOtpSession(session.secret),
};

export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  const body = await readJson(request, 512).catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return reply({ error: "Invalid request." }, 400);
  const value = body as Record<string, unknown>;
  const requestCode = value.action === "request" && Object.keys(value).length === 2;
  const confirmCode = value.action === "confirm" && Object.keys(value).length === 3 &&
    typeof value.code === "string" && /^[0-9]{6}$/.test(value.code);
  if (!requestCode && !confirmCode) return reply({ error: "Invalid request." }, 400);
  const identity = otpIdentity(process.env, value.role);
  if (!identity) return reply({ error: "OTP acceptance is disabled." }, 503);
  const jar = await cookies();
  if (jar.get(SESSION_COOKIE)?.value) return reply({ error: "Sign out before activating another identity." }, 409);
  if (requestCode) {
    const result = await coordinator.request(identity, dependencies);
    if (!result.ok) return reply({ error: "OTP request unavailable. Wait before retrying." }, result.status);
    jar.set(pendingCookie, result.nonce, {
      httpOnly: true, sameSite: "strict", secure: false, path: pendingPath, maxAge: 600,
    });
    return reply({ message: "If eligible, a code was sent to the controlled Gmail inbox." }, 202);
  }
  if (typeof value.code !== "string") return reply({ error: "Invalid request." }, 400);
  const result = await coordinator.confirm(identity, jar.get(pendingCookie)?.value, value.code, dependencies);
  if (!result.ok) return reply({ error: "Code expired, invalid or unavailable. Wait before retrying." }, result.status);
  try {
    jar.delete({ name: pendingCookie, path: pendingPath });
    await storeSession(result.session.secret, result.session.expire);
  } catch {
    await revokeOtpSession(result.session.secret).catch(() => undefined);
    return reply({ error: "Local session unavailable." }, 503);
  }
  return reply({ message: "Code accepted. Continue with identity and MFA verification." });
}

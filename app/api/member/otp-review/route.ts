import { cookies } from "next/headers";
import { AppwriteException } from "node-appwrite";
import { gate, readJson, reply } from "@/lib/appwrite/http";
import { loginAccount, publicAccount, storeSession } from "@/lib/appwrite/server";
import { otpIdentity } from "@/lib/appwrite/otp-review";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Local-only acceptance. No credentials, tokens or user IDs are returned.
export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  const body = await readJson(request, 512).catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return reply({ error: "Invalid request." }, 400);
  const value = body as Record<string, unknown>;
  if (value.action === "request" && Object.keys(value).length === 2) {
    const identity = otpIdentity(process.env, value.role);
    if (!identity) return reply({ error: "OTP acceptance is disabled." }, 503);
    try {
      const token = await publicAccount().createEmailToken({ userId: identity.userId, email: identity.email });
      if (token.userId !== identity.userId || !token.$id) throw new Error("Unexpected token identity");
      (await cookies()).set("ej_otp_pending", JSON.stringify({ tokenId: token.$id, role: identity.role }), {
        httpOnly: true, sameSite: "strict", secure: false, path: "/api/member/otp-review", maxAge: 600,
      });
    } catch {
      // Do not disclose whether a specific account or email exists.
      return reply({ error: "OTP request unavailable. Wait before retrying." }, 503);
    }
    return reply({ message: "If eligible, a code was sent to the controlled Gmail inbox." }, 202);
  }
  if (value.action === "confirm" && Object.keys(value).length === 3 &&
      typeof value.code === "string" && /^[0-9]{6}$/.test(value.code)) {
    const identity = otpIdentity(process.env, value.role);
    if (!identity) return reply({ error: "OTP acceptance is disabled." }, 503);
    try {
      const jar = await cookies();
      const pending = JSON.parse(jar.get("ej_otp_pending")?.value ?? "null");
      if (!pending || pending.role !== identity.role || typeof pending.tokenId !== "string")
        return reply({ error: "Request a new code." }, 401);
      const session = await loginAccount().createSession({ tokenId: pending.tokenId, secret: value.code });
      jar.delete({ name: "ej_otp_pending", path: "/api/member/otp-review" });
      if (session.userId !== identity.userId) throw new Error("Unexpected session identity");
      await storeSession(session.secret, session.expire);
      return reply({ message: "Code accepted. Continue with identity and MFA verification." });
    } catch (error) {
      if (error instanceof AppwriteException && error.code === 429)
        return reply({ error: "Too many attempts. Wait before retrying." }, 429);
      return reply({ error: "Code expired or invalid." }, 401);
    }
  }
  return reply({ error: "Invalid request." }, 400);
}

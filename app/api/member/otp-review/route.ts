import { AppwriteException } from "node-appwrite";
import { gate, readJson, reply } from "@/lib/appwrite/http";
import { publicAccount, storeSession } from "@/lib/appwrite/server";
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
      await publicAccount().createEmailToken({ userId: identity.userId, email: identity.email });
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
      const session = await publicAccount().createSession({ userId: identity.userId, secret: value.code });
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

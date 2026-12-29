import { AppwriteException, AuthenticationFactor } from "node-appwrite";
import { authInput } from "@/lib/appwrite/input";
import { otpAssignedUser, otpLocalActionAllowed } from "@/lib/appwrite/otp-local";
import { gate, readJson, reply } from "@/lib/appwrite/http";
import {
  clearSession,
  configuredOrigin,
  currentMember,
  ID,
  loginAccount,
  publicAccount,
  sessionAccount,
  storeSession,
} from "@/lib/appwrite/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  try {
    const user = await currentMember();
    return user
      ? reply({ member: { name: user.name, emailVerified: user.emailVerification } })
      : reply({ error: "Sign in required." }, 401);
  } catch (error) {
    if (error instanceof AppwriteException && error.type === "user_more_factors_required")
      return reply({ mfaRequired: true }, 401);
    return reply({ error: "Sign in required." }, 401);
  }
}

export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  const parsed = authInput.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return reply({ error: "Invalid account request." }, 400);
  const input = parsed.data;
  if (!otpLocalActionAllowed(process.env, {
    action: input.action,
    userId: input.action === "verify-confirm" ? input.userId : undefined,
  })) return reply({ error: "Use the local OTP activation interface." }, 403);
  const origin = configuredOrigin();
  try {
    switch (input.action) {
      case "signup":
        await publicAccount().create({
          userId: ID.unique(),
          email: input.email,
          password: input.password,
          name: input.name,
        });
        return reply(
          { message: "If eligible, your account request was received. Try signing in." },
          202,
        );
      case "login": {
        const session = await loginAccount().createEmailPasswordSession({
          email: input.email,
          password: input.password,
        });
        await storeSession(session.secret, session.expire);
        return reply({ message: "Checking sign-in…" });
      }
      case "totp": {
        const account = await sessionAccount();
        if (!account) return reply({ error: "Sign in required." }, 401);
        const challenge = await account.createMFAChallenge({ factor: AuthenticationFactor.Totp });
        await account.updateMFAChallenge({ challengeId: challenge.$id, otp: input.code });
        await account.get();
        return reply({ message: "Authenticator verified." });
      }
      case "logout": {
        const account = await sessionAccount();
        // Only clear the cookie after remote revocation succeeds (or session is invalid).
        if (account) {
          await account.deleteSession({ sessionId: "current" }).catch((error: unknown) => {
            if (!(error instanceof AppwriteException) || error.code !== 401) throw error;
          });
        }
        await clearSession();
        return reply({ message: "Signed out." });
      }
      case "verify-request": {
        const account = await sessionAccount();
        if (!account) return reply({ error: "Sign in required." }, 401);
        if (process.env.EJ_OTP_LOCAL_ONLY === "true" && !otpAssignedUser(process.env, (await account.get()).$id))
          return reply({ error: "Assigned synthetic identity required." }, 403);
        await account.createVerification({ url: `${origin}/account?flow=verify` });
        return reply({ message: "Verification request received." }, 202);
      }
      case "verify-confirm":
        await publicAccount().updateVerification({ userId: input.userId, secret: input.secret });
        return reply({ message: "Email verified. Sign in to continue." });
      case "recovery-request":
        // Do not disclose account existence.
        await publicAccount()
          .createRecovery({ email: input.email, url: `${origin}/account?flow=recover` })
          .catch(() => undefined);
        return reply({ message: "If eligible, recovery instructions will be sent." }, 202);
      case "recovery-confirm":
        await publicAccount().updateRecovery({
          userId: input.userId,
          secret: input.secret,
          password: input.password,
        });
        await clearSession();
        return reply({ message: "Password updated. Sign in again." });
    }
  } catch {
    if (input.action === "signup")
      return reply({ message: "If eligible, your account request was received. Try signing in." }, 202);
    return reply({ error: "Account operation could not be completed." }, 400);
  }
}

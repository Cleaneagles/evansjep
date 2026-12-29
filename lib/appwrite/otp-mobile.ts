// Android review core. No HTTP listener, browser cookie, credential store, or provider import.
import type { createOtpCoordinator } from "./otp-challenge.ts";
import { otpFixtureNames } from "./otp-local.ts";
import type { OtpIdentity, OtpRole } from "./otp-review.ts";

type Coordinator = ReturnType<typeof createOtpCoordinator>;
type OtpDependencies = Parameters<Coordinator["request"]>[1];
type DirectoryUser = Awaited<ReturnType<OtpDependencies["lookup"]>> & {
  name: string;
  emailVerification: boolean;
  mfa: boolean;
};
type Session = Awaited<ReturnType<OtpDependencies["exchange"]>>;
type Member = { $id: string; email: string; status: boolean; emailVerification: boolean; mfa: boolean };
export type MobileProvider = {
  directory(userId: string): Promise<DirectoryUser>;
  issue: OtpDependencies["issue"];
  exchange: OtpDependencies["exchange"];
  discard: OtpDependencies["discard"];
  member(secret: string): Promise<Member>;
  currentSession(secret: string): Promise<{ userId: string; current: boolean; expire: string }>;
  requestVerification(secret: string): Promise<{ userId: string }>;
  confirmVerification(secret: string, userId: string, code: string): Promise<unknown>;
};
export type MobileInput = {
  confirm: (role: OtpRole, action: "sign-in" | "verify-email") => Promise<boolean>;
  code: (role: OtpRole, action: "sign-in" | "verify-email") => Promise<string>;
  cancelled: () => boolean;
};
export type MobileResult =
  | { result: "passed"; emailVerified: true; sessionRevoked: true }
  | { result: "blocked" | "cancelled" | "failed"; sessionRevoked: boolean; cleanupUncertain: boolean };

const codePattern = /^[0-9]{6}$/u;
const matches = (identity: OtpIdentity, user: Member) =>
  user.$id === identity.userId && user.email.toLowerCase() === identity.email && user.status === true;
const directoryMatches = (identity: OtpIdentity, user: DirectoryUser) =>
  matches(identity, user) && user.name === otpFixtureNames[identity.role];
const failure = (result: "blocked" | "cancelled" | "failed", cleanupUncertain = false): MobileResult =>
  ({ result, sessionRevoked: false, cleanupUncertain });

// Single role, single process, no automatic resend. A caller must stop the whole exercise
// on any non-pass; the shared coordinator retains its original replay/rate-limit rules.
export async function activateMobileRole(
  identity: OtpIdentity,
  provider: MobileProvider,
  input: MobileInput,
  coordinator: Coordinator,
  clock = Date.now,
): Promise<MobileResult> {
  let session: Session | undefined;
  let cleanupUncertain = false;
  let result: "passed" | "blocked" | "cancelled" | "failed" = "failed";
  const deps: OtpDependencies = {
    async lookup(expected) {
      const user = await provider.directory(expected.userId);
      // This milestone does not enroll, disable, or challenge MFA. Never bypass an existing factor.
      if (!directoryMatches(expected, user) || user.mfa !== false || input.cancelled()) {
        throw new Error("Directory preflight denied");
      }
      return user;
    },
    async issue(expected) {
      if (input.cancelled()) throw new Error("Cancelled");
      return provider.issue(expected);
    },
    async exchange(tokenId, code) {
      if (input.cancelled()) throw new Error("Cancelled");
      try {
        const value = await provider.exchange(tokenId, code);
        if (!value.secret) cleanupUncertain = true;
        return value;
      } catch (error) {
        // Unknown provider/network failure can occur after a server-side session was minted.
        // Stop, never retry on uncertainty; only explicit auth denials can be retried.
        if (typeof error !== "object" || error === null || !("code" in error) ||
            ![400, 401, 403, 429].includes(Number(error.code))) cleanupUncertain = true;
        throw error;
      }
    },
    async discard(value) {
      try {
        await provider.discard(value);
      } catch {
        cleanupUncertain = true;
        throw new Error("Session cleanup uncertain");
      }
    },
  };
  try {
    if (input.cancelled()) return failure("cancelled");
    const initial = await provider.directory(identity.userId);
    if (!directoryMatches(identity, initial) || initial.mfa !== false) return failure("blocked");
    if (!(await input.confirm(identity.role, "sign-in")) || input.cancelled()) return failure("cancelled");
    const requested = await coordinator.request(identity, deps);
    if (!requested.ok) return failure("failed", cleanupUncertain);
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = await input.code(identity.role, "sign-in");
      if (!code || input.cancelled()) return failure("cancelled", cleanupUncertain);
      // A malformed input consumes a local prompt (not a provider attempt).
      if (!codePattern.test(code)) continue;
      const confirmed = await coordinator.confirm(identity, requested.nonce, code, deps);
      if (confirmed.ok) {
        session = confirmed.session;
        break;
      }
      if (cleanupUncertain || confirmed.status !== 401) return failure("failed", cleanupUncertain);
    }
    if (!session) return failure("failed", cleanupUncertain);
    if (input.cancelled()) {
      result = "cancelled";
    } else {
      const member = await provider.member(session.secret);
      const current = await provider.currentSession(session.secret);
      if (!matches(identity, member) || member.mfa !== false || current.userId !== identity.userId ||
          current.current !== true || !(Date.parse(current.expire) > clock())) throw new Error("Session mismatch");
      if (!member.emailVerification) {
        if (!(await input.confirm(identity.role, "verify-email")) || input.cancelled()) {
          result = "cancelled";
        } else {
          const verification = await provider.requestVerification(session.secret);
          const deadline = clock() + 10 * 60_000;
          if (verification.userId !== identity.userId) throw new Error("Verification mismatch");
          const code = await input.code(identity.role, "verify-email");
          if (!code || input.cancelled()) {
            result = "cancelled";
          } else {
            if (!codePattern.test(code) || clock() >= deadline || Date.parse(session.expire) <= clock()) {
              throw new Error("Verification rejected");
            }
            await provider.confirmVerification(session.secret, identity.userId, code);
            result = "passed";
          }
        }
      } else {
        result = "passed";
      }
      if (result === "passed") {
        // Verification is a separate provider fact; never infer it from a login code or response.
        const verified = await provider.member(session.secret);
        const directory = await provider.directory(identity.userId);
        if (!matches(identity, verified) || verified.emailVerification !== true || verified.mfa !== false ||
            !directoryMatches(identity, directory) || directory.emailVerification !== true || directory.mfa !== false) {
          throw new Error("Email verification not established");
        }
      }
    }
  } catch {
    result = input.cancelled() ? "cancelled" : "failed";
  } finally {
    if (session) {
      try {
        await provider.discard(session);
      } catch {
        cleanupUncertain = true;
      }
    }
  }
  if (result === "passed" && session && !cleanupUncertain) {
    return { result: "passed", emailVerified: true, sessionRevoked: true };
  }
  return { result: result === "passed" ? "failed" : result, sessionRevoked: Boolean(session) && !cleanupUncertain,
    cleanupUncertain };
}

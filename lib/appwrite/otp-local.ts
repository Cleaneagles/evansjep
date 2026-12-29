// Local-only runtime preparation. The directory lookup is injected so tests never contact Appwrite.
import { acceptanceTarget } from "./acceptance.ts";
import { otpIdentity, otpRoles, type OtpRole } from "./otp-review.ts";
import { validId } from "./policy.ts";

export const otpLocalOrigin = "http://127.0.0.1:4179";
export const otpFixtureNames: Readonly<Record<OtpRole, string>> = {
  operator: "EJ Synthetic Operator",
  founder: "EJ Synthetic Founder",
  school: "EJ Synthetic School Client",
  community: "EJ Synthetic Community Client",
};

const forwardedEnv = [
  "PATH", "Path", "SystemRoot", "SYSTEMROOT", "WINDIR", "COMSPEC", "ComSpec", "PATHEXT",
  "SYSTEMDRIVE", "TEMP", "TMP", "TMPDIR", "HOME", "USERPROFILE", "APPDATA", "LOCALAPPDATA",
  "HOMEDRIVE", "HOMEPATH", "SHELL", "TERM", "COLORTERM", "LANG", "LC_ALL", "TZ",
  "NUMBER_OF_PROCESSORS", "PROCESSOR_ARCHITECTURE",
] as const;

type Inputs = { directoryKey: string; sessionKey: string; ids: Record<OtpRole, string> };
type DirectoryUser = { $id: string; name: string; email: string; status: boolean; emailVerification: boolean; mfa: boolean };

export function cleanOtpCheckout(names: string[]) {
  return !names.some(name => name === ".env" || (name.startsWith(".env.") && name !== ".env.example") || name === ".vercel");
}

export function otpRuntimeBase(parent: NodeJS.ProcessEnv) {
  if (parent.VERCEL || parent.VERCEL_ENV || parent.CI === "true" || parent.CI === "1") return null;
  // Forward only OS essentials, never unrelated application credentials or NODE_OPTIONS.
  const env: NodeJS.ProcessEnv = {};
  for (const name of forwardedEnv) {
    if (parent[name] !== undefined) env[name] = parent[name];
  }
  return Object.assign(env, {
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    EJ_MEMBER_ORIGIN: otpLocalOrigin,
    EJ_MEMBER_REVIEW: "true",
    EJ_APPWRITE_ACCEPTANCE: "true",
    EJ_OTP_REVIEW: "true",
    EJ_OTP_LOCAL_ONLY: "true",
    CONTACT_ENABLED: "false",
    EJ_COMMERCIAL_REVIEW: "false",
    EJ_COMMERCIAL_SEED_ALLOWED: "false",
    EJ_WORKSPACE_REVIEW: "false",
    EJ_COMPLIMENTARY_REVIEW: "false",
    EJ_EDITORIAL_REVIEW: "false",
    EJ_LIBRARY_REVIEW: "false",
    EJ_PLATFORM_ACCEPTANCE: "false",
    EJ_MEMBER_EXPORT_REVIEW: "false",
    EJ_ACCEPTANCE_EMAILS_CONTROLLED: "false",
  });
}

export function otpLaunchInputsValid(inputs: Inputs) {
  const ids = otpRoles.map(role => inputs.ids[role]);
  return ids.every(validId) && new Set(ids).size === 4 &&
    Boolean(inputs.directoryKey.trim()) && Boolean(inputs.sessionKey.trim()) &&
    inputs.directoryKey.trim() !== inputs.sessionKey.trim();
}

export async function prepareOtpRuntime(
  parent: NodeJS.ProcessEnv,
  inputs: Inputs,
  lookup: (userId: string) => Promise<DirectoryUser>,
) {
  const base = otpRuntimeBase(parent);
  if (!base || !acceptanceTarget(base) || !otpLaunchInputsValid(inputs)) return null;
  const env: NodeJS.ProcessEnv = {
    ...base,
    APPWRITE_OTP_DIRECTORY_READ_KEY: inputs.directoryKey.trim(),
    APPWRITE_SESSION_KEY: inputs.sessionKey.trim(),
  };
  const evidence = [];
  for (const role of otpRoles) {
    const userId = inputs.ids[role];
    const user = await lookup(userId);
    if (user.$id !== userId || user.name !== otpFixtureNames[role] || user.status !== true ||
        typeof user.email !== "string" || !user.email) return null;
    const suffix = role.toUpperCase();
    env[`EJ_COMMERCIAL_${suffix}`] = userId;
    env[`EJ_OTP_${suffix}_EMAIL`] = user.email.toLowerCase();
    evidence.push({ role, active: true, emailVerified: user.emailVerification === true, mfaEnabled: user.mfa === true });
  }
  // The existing boundary checks the complete four-role and one-inbox configuration.
  if (!otpRoles.every(role => otpIdentity(env, role))) return null;
  return { env, evidence };
}

// The launcher is deliberately not a registration, password-login or recovery surface.
export function otpAssignedUser(env: NodeJS.ProcessEnv, userId: unknown) {
  return otpRoles.some(role => otpIdentity(env, role)?.userId === userId && validId(userId));
}

export function otpLocalActionAllowed(env: NodeJS.ProcessEnv, input: { action: string; userId?: unknown }) {
  if (env.EJ_OTP_LOCAL_ONLY !== "true") return true;
  if (input.action === "logout" || input.action === "totp" || input.action === "verify-request") return true;
  return input.action === "verify-confirm" && otpAssignedUser(env, input.userId);
}

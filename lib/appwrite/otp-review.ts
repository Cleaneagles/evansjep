import { acceptanceTarget } from "./acceptance.ts";
import { validId } from "./policy.ts";

export const otpRoles = ["operator", "founder", "school", "community"] as const;
export type OtpRole = (typeof otpRoles)[number];

export function otpIdentity(env: NodeJS.ProcessEnv, role: unknown) {
  if (env.EJ_OTP_REVIEW !== "true" || !acceptanceTarget(env) ||
      typeof role !== "string" || !otpRoles.includes(role as OtpRole) ||
      !env.APPWRITE_OTP_DIRECTORY_READ_KEY?.trim() || !env.APPWRITE_SESSION_KEY?.trim() ||
      env.APPWRITE_OTP_DIRECTORY_READ_KEY.trim() === env.APPWRITE_SESSION_KEY.trim()) return null;
  const userIds = [env.EJ_COMMERCIAL_OPERATOR, env.EJ_COMMERCIAL_FOUNDER,
    env.EJ_COMMERCIAL_SCHOOL, env.EJ_COMMERCIAL_COMMUNITY];
  if (!userIds.every(validId) || new Set(userIds).size !== 4) return null;
  const index = otpRoles.indexOf(role as OtpRole);
  const aliases = [env.EJ_OTP_OPERATOR_EMAIL, env.EJ_OTP_FOUNDER_EMAIL,
    env.EJ_OTP_SCHOOL_EMAIL, env.EJ_OTP_COMMUNITY_EMAIL];
  // One explicitly controlled inbox with distinct plus-addresses, not independent mailboxes.
  const parsed = aliases.map(email => email?.toLowerCase().match(/^([a-z0-9]+(?:\.[a-z0-9]+)*)\+([a-z0-9_-]+)@gmail\.com$/));
  if (parsed.some(item => !item) ||
      new Set(parsed.map(item => item?.[1])).size !== 1 ||
      new Set(parsed.map(item => item?.[2])).size !== 4) return null;
  const userId = userIds[index];
  const email = aliases[index];
  if (!validId(userId) || typeof email !== "string") return null;
  return { userId, email: email.toLowerCase(), role: otpRoles[index] };
}

export type OtpIdentity = NonNullable<ReturnType<typeof otpIdentity>>;

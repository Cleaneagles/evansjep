import { acceptanceTarget } from "./acceptance";
import { validId } from "./policy";

export const otpRoles = ["operator", "founder", "school", "community"] as const;
export type OtpRole = (typeof otpRoles)[number];

export function otpIdentity(env: NodeJS.ProcessEnv, role: unknown) {
  if (env.EJ_OTP_REVIEW !== "true" || !acceptanceTarget(env) ||
      typeof role !== "string" || !otpRoles.includes(role as OtpRole)) return null;
  const userIds = [env.EJ_COMMERCIAL_OPERATOR, env.EJ_COMMERCIAL_FOUNDER,
    env.EJ_COMMERCIAL_SCHOOL, env.EJ_COMMERCIAL_COMMUNITY];
  if (!userIds.every(validId) || new Set(userIds).size !== 4) return null;
  const index = otpRoles.indexOf(role as OtpRole);
  const aliases = [
    "realevansjep+ej-operator@gmail.com",
    "realevansjep+ej-founder@gmail.com",
    "realevansjep+ej-school@gmail.com",
    "realevansjep+ej-community@gmail.com",
  ];
  return { userId: userIds[index]!, email: aliases[index]!, role };
}

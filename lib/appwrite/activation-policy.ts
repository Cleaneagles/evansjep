// Pure policy for the isolated acceptance OTP flow. Never persist OTPs or session secrets.
export const activationRoles = ["operator", "founder", "school", "community"] as const;
export type ActivationRole = (typeof activationRoles)[number];
const base = "realevansjep";
const suffix = "@gmail.com";
export function activationAlias(role: ActivationRole) {
  return `${base}+ej-${role}${suffix}`;
}
export function allowedActivationEmail(value: unknown): value is string {
  return typeof value === "string" &&
    activationRoles.some((role) => value === activationAlias(role));
}
export function activationEnabled(env: Readonly<Record<string, string | undefined>>) {
  // Never activate this route on Vercel or against the canonical project.
  return env.EJ_MEMBER_REVIEW === "true" &&
    env.EJ_APPWRITE_ACCEPTANCE === "true" &&
    env.EJ_ACTIVATION_REVIEW === "true" &&
    !env.VERCEL && !env.VERCEL_ENV &&
    /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(env.EJ_MEMBER_ORIGIN ?? "");
}
export function validOtp(value: unknown): value is string {
  return typeof value === "string" && /^[0-9]{6}$/.test(value);
}

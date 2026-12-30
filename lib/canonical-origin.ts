const legacyOrigin = "https://evansjep.vercel.app";
const apexOrigin = "https://evansjep.com";

// Match the verified production routing: the apex redirects to the www host.
export const defaultCanonicalOrigin = "https://www.evansjep.com";
export const approvedCanonicalOrigins = [defaultCanonicalOrigin, apexOrigin, legacyOrigin] as const;

export function isApprovedCanonicalOrigin(value: unknown): value is (typeof approvedCanonicalOrigins)[number] {
  return approvedCanonicalOrigins.some((origin) => origin === value);
}

// Static deployment configuration only. Never trust a request Host or forwarded header.
export function resolveCanonicalOrigin(configured: string | undefined) {
  if (configured === undefined || configured === "") return defaultCanonicalOrigin;
  if (isApprovedCanonicalOrigin(configured)) return configured;
  throw new Error("Invalid EJ_CANONICAL_ORIGIN; use an approved Evans Jep HTTPS origin.");
}

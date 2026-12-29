const legacyOrigin = "https://evansjep.vercel.app";
const officialOrigin = "https://evansjep.com";

// Deployment configuration, never derived from Host, forwarded headers or a
// request parameter. Keep the existing public origin until an approved cutover.
export function resolveCanonicalOrigin(configured: string | undefined) {
  if (configured === undefined || configured === "") return legacyOrigin;
  if (configured === legacyOrigin || configured === officialOrigin) return configured;
  throw new Error("Invalid EJ_CANONICAL_ORIGIN; use an approved Evans Jep HTTPS origin.");
}

export const identity = {
  name: "Evans Jep",
  positioning: "Builder.",
  mission: "Creating lasting value and advancing God’s purpose.",
  signature: "Faith. Knowledge. Purpose. Creation.",
  foundation: "Rooted in Christ.",
  doxology: "SOLI DEO GLORIA.",
  description: "Builder. Creating lasting value and advancing God’s purpose.",
  principle: "Made in His image, we should create.",
  url: resolveCanonicalOrigin(process.env.EJ_CANONICAL_ORIGIN),
} as const;

export const canIndex = process.env.VERCEL_ENV === "production";

import { resolveCanonicalOrigin } from "./canonical-origin.ts";

export { resolveCanonicalOrigin } from "./canonical-origin.ts";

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

export const canIndex = process.env.EJ_BUILD_DEPLOYMENT === "public-production";

// The interactive synthetic workspace must not be included in the production experience.
export function commercialReviewAvailable(env: Readonly<Record<string, string | undefined>>) {
  return env.VERCEL_ENV === "preview" || (!env.VERCEL && !env.VERCEL_ENV);
}

import { isLocalReview } from "./deployment-context.js";

// A synthetic review is available only in an explicitly local build and runtime.
export function commercialReviewAvailable(
  env: Readonly<Record<string, string | undefined>>,
  buildContext?: string,
) {
  return isLocalReview(env, buildContext);
}

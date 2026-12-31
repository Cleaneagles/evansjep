// One non-secret build classification shared by metadata, headers and review gates.
/** @typedef {"public-production" | "hosted-review" | "local-review" | "unclassified"} DeploymentContext */
/** @typedef {Readonly<Record<string, string | undefined>>} DeploymentEnv */
const vercelMarkers = ["VERCEL", "VERCEL_ENV", "VERCEL_URL", "VERCEL_TARGET_ENV"];
const netlifyMarkers = ["NETLIFY", "CONTEXT", "DEPLOY_ID", "DEPLOY_URL", "SITE_ID", "NETLIFY_LOCAL"];

/** @param {DeploymentEnv} env @returns {DeploymentContext} */
function resolveDeploymentContext(env) {
  const vercel = vercelMarkers.some((key) => Boolean(env[key]));
  const netlify = netlifyMarkers.some((key) => Boolean(env[key]));
  if (vercel && netlify) return "hosted-review";
  if (vercel) {
    return env.VERCEL_ENV === "production" ? "public-production" : "hosted-review";
  }
  if (netlify) {
    return env.NETLIFY === "true" &&
      env.CONTEXT === "production" &&
      env.EJ_NETLIFY_RELEASE === "production" &&
      !env.NETLIFY_LOCAL
      ? "public-production"
      : "hosted-review";
  }
  // An absent provider marker is not proof that a process is local.
  return env.EJ_LOCAL_REVIEW === "true" && !env.EJ_NETLIFY_RELEASE
    ? "local-review"
    : "unclassified";
}

/** @param {DeploymentEnv} env @param {string} buildContext */
function isLocalReview(env, buildContext = resolveDeploymentContext(env)) {
  return buildContext === "local-review" && resolveDeploymentContext(env) === "local-review";
}

module.exports = { resolveDeploymentContext, isLocalReview };

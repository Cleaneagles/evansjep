// Non-secret, exact acceptance target. Never fall back to the canonical project.
// This identifier reserves a dedicated NYC project for synthetic tests only.
import { reviewOrigin } from "./policy.ts";

export const ACCEPTANCE_PROJECT = "evans-jep-acceptance";
export const ACCEPTANCE_ENDPOINT = "https://nyc.cloud.appwrite.io/v1";

export function acceptanceTarget(env: NodeJS.ProcessEnv, buildContext?: string) {
  if (env.EJ_APPWRITE_ACCEPTANCE !== "true" || !reviewOrigin(env, buildContext)) return null;
  return { endpoint: ACCEPTANCE_ENDPOINT, projectId: ACCEPTANCE_PROJECT };
}

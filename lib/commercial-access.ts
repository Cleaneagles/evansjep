import { acceptanceTarget } from "./appwrite/acceptance.ts";
import { isVerifiedMember, validId, type VerifiedIdentity } from "./appwrite/policy.ts";
import type { Seat } from "./commercial-approvals.ts";

export function commercialSeats(env: NodeJS.ProcessEnv) {
  if (env.EJ_COMMERCIAL_REVIEW !== "true" || !acceptanceTarget(env)) return null;
  const users = [env.EJ_COMMERCIAL_OPERATOR, env.EJ_COMMERCIAL_FOUNDER,
    env.EJ_COMMERCIAL_SCHOOL, env.EJ_COMMERCIAL_COMMUNITY];
  if (!users.every(validId) || new Set(users).size !== users.length) return null;
  return new Map<string, Seat>([
    [users[0], "operator"], [users[1], "founder"], [users[2], "school"], [users[3], "community"],
  ]);
}

export function commercialSeat(env: NodeJS.ProcessEnv, user: VerifiedIdentity | null) {
  if (!isVerifiedMember(user)) return null;
  return commercialSeats(env)?.get(user.$id) ?? null;
}

export function commercialJournalConfig(env: NodeJS.ProcessEnv) {
  const assignments = commercialSeats(env);
  if (!assignments || !validId(env.EJ_COMMERCIAL_DATASET) || !env.APPWRITE_COMMERCIAL_KEY?.trim()) return null;
  return { dataset: env.EJ_COMMERCIAL_DATASET, assignments };
}

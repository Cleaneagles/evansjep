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

export function organizationBindings(env: NodeJS.ProcessEnv) {
  const staff = env.EJ_COMMERCIAL_STAFF_TEAM;
  const school = env.EJ_COMMERCIAL_SCHOOL_TEAM;
  const community = env.EJ_COMMERCIAL_COMMUNITY_TEAM;
  const operatorId = env.EJ_COMMERCIAL_OPERATOR_MEMBERSHIP;
  const founderId = env.EJ_COMMERCIAL_FOUNDER_MEMBERSHIP;
  const schoolId = env.EJ_COMMERCIAL_SCHOOL_MEMBERSHIP;
  const communityId = env.EJ_COMMERCIAL_COMMUNITY_MEMBERSHIP;
  if (!validId(staff) || !validId(school) || !validId(community) || new Set([staff, school, community]).size !== 3 ||
      !validId(operatorId) || !validId(founderId) || !validId(schoolId) || !validId(communityId) ||
      new Set([operatorId, founderId, schoolId, communityId]).size !== 4) return null;
  return {
    operator: { teamId: staff, membershipId: operatorId, role: "ej-operator" },
    founder: { teamId: staff, membershipId: founderId, role: "ej-founder" },
    school: { teamId: school, membershipId: schoolId, role: "owner" },
    community: { teamId: community, membershipId: communityId, role: "owner" },
  } satisfies Record<Seat, { teamId: string; membershipId: string; role: string }>;
}

export function commercialJournalConfig(env: NodeJS.ProcessEnv) {
  const assignments = commercialSeats(env);
  const organizations = organizationBindings(env);
  if (!organizations || !assignments || !validId(env.EJ_COMMERCIAL_DATASET) || !env.APPWRITE_COMMERCIAL_KEY?.trim()) return null;
  return { dataset: env.EJ_COMMERCIAL_DATASET, assignments, organizations };
}

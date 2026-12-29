import { isVerifiedMember, validId, type VerifiedIdentity } from "./appwrite/policy.ts";
import { commercialSeats, organizationBindings } from "./commercial-access.ts";

type User = VerifiedIdentity & { mfa: boolean; impersonatorUserId?: string | null };
type Session = {
  $id: string; userId: string; current: boolean; expire: string;
  factors: string[]; mfaUpdatedAt: string;
};
type Membership = { $id: string; userId: string; teamId: string; confirm: boolean; roles: string[] };
type Directory = {
  user(): Promise<User>;
  session(): Promise<Session>;
  membership(input: { teamId: string; membershipId: string }): Promise<Membership>;
};

export async function resolveCommercialIdentity(env: NodeJS.ProcessEnv, directory: Directory, clock = Date.now) {
  const assignments = commercialSeats(env);
  const bindings = organizationBindings(env);
  if (!assignments || !bindings) return null;
  const user = await directory.user();
  if (!isVerifiedMember(user) || user.impersonatorUserId) return null;
  const seat = assignments.get(user.$id);
  if (!seat) return null;
  const { teamId, membershipId, role } = bindings[seat];
  const session = await directory.session();
  if (session.current !== true || session.userId !== user.$id || !validId(session.$id)) return null;
  const staff = seat === "operator" || seat === "founder";
  if (staff && (user.mfa !== true || !Array.isArray(session.factors) || !session.factors.includes("totp"))) return null;
  const member = await directory.membership({ teamId, membershipId });
  if (member.confirm !== true || member.$id !== membershipId || member.teamId !== teamId || member.userId !== user.$id ||
      !Array.isArray(member.roles) || !member.roles.includes(role)) return null;
  if (staff && (member.roles.includes("owner") || member.roles.includes(seat === "operator" ? "ej-founder" : "ej-operator"))) return null;
  const now = clock();
  if (!(Date.parse(session.expire) > now)) return null;
  if (staff) {
    const age = now - Date.parse(session.mfaUpdatedAt);
    if (!Number.isFinite(age) || age < 0 || age >= 30 * 60_000) return null;
  }
  return { userId: user.$id, sessionId: session.$id, seat, teamId, membershipId };
}

export type CommercialIdentity = NonNullable<Awaited<ReturnType<typeof resolveCommercialIdentity>>>;
export function sameCommercialIdentity(prior: CommercialIdentity, current: CommercialIdentity | null) {
  return current?.userId === prior.userId && current.sessionId === prior.sessionId && current.seat === prior.seat &&
    current.teamId === prior.teamId && current.membershipId === prior.membershipId;
}

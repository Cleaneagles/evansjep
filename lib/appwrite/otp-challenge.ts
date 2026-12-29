// A bounded, process-local acceptance coordinator. No provider SDK or credentials.
import { randomUUID } from "node:crypto";
import type { OtpIdentity, OtpRole } from "./otp-review.ts";

type DirectoryUser = { $id: string; email: string; status: boolean };
type Session = { userId: string; secret: string; expire: string };
type Dependencies = {
  lookup(identity: OtpIdentity): Promise<DirectoryUser>;
  issue(identity: OtpIdentity): Promise<{ userId: string; $id: string }>;
  exchange(tokenId: string, code: string): Promise<Session>;
  discard(session: Session): Promise<unknown>;
};
type Pending = OtpIdentity & { nonce: string; tokenId: string; expires: number; attempts: number };
type State = { busy: boolean; nextRequest: number; pending?: Pending };

const lifetime = 10 * 60_000;
const cooldown = 60_000;
const maxAttempts = 5;
const failure = (status: 401 | 429 | 503) => ({ ok: false as const, status });
const identityMatches = (expected: OtpIdentity, actual: DirectoryUser) =>
  actual.$id === expected.userId && actual.email.toLowerCase() === expected.email && actual.status === true;

// Four fixed seats, one outstanding challenge per seat. A process restart invalidates all
// pending challenges. Local acceptance must use one instance; not a production rate limiter.
export function createOtpCoordinator(clock = Date.now, nonce: () => string = randomUUID) {
  const states = new Map<OtpRole, State>();
  function stateFor(role: OtpRole) {
    let state = states.get(role);
    if (!state) {
      state = { busy: false, nextRequest: 0 };
      states.set(role, state);
    }
    return state;
  }
  return {
    async request(identity: OtpIdentity, deps: Dependencies) {
      const state = stateFor(identity.role);
      const now = clock();
      if (state.busy || now < state.nextRequest) return failure(429);
      state.busy = true;
      state.nextRequest = now + cooldown;
      state.pending = undefined;
      try {
        // Appwrite email-token creation can register an unknown email. Never intentionally
        // issue a token without first verifying the pre-existing account and exact alias.
        if (!identityMatches(identity, await deps.lookup(identity))) return failure(503);
        const token = await deps.issue(identity);
        if (!token.$id || token.userId !== identity.userId) return failure(503);
        const pending = { ...identity, nonce: nonce(), tokenId: token.$id, expires: clock() + lifetime, attempts: 0 };
        state.pending = pending;
        return { ok: true as const, nonce: pending.nonce };
      } catch {
        return failure(503);
      } finally {
        state.busy = false;
      }
    },
    async confirm(identity: OtpIdentity, proof: string | undefined, code: string, deps: Dependencies) {
      const state = stateFor(identity.role);
      if (state.busy) return failure(429);
      const pending = state.pending;
      if (!pending || !proof || pending.nonce !== proof || pending.userId !== identity.userId ||
          pending.email !== identity.email || !/^[0-9]{6}$/.test(code)) return failure(401);
      if (clock() >= pending.expires || pending.attempts >= maxAttempts) {
        state.pending = undefined;
        return failure(401);
      }
      state.busy = true;
      pending.attempts++;
      try {
        if (!identityMatches(identity, await deps.lookup(identity))) {
          state.pending = undefined;
          return failure(401);
        }
        if (clock() >= pending.expires) {
          state.pending = undefined;
          return failure(401);
        }
        const session = await deps.exchange(pending.tokenId, code);
        // Consume before returning success or any unexpected session. A retry cannot replay it.
        state.pending = undefined;
        if (session.userId !== identity.userId || !session.secret || !(Date.parse(session.expire) > clock())) {
          if (session.secret) await deps.discard(session).catch(() => undefined);
          return failure(401);
        }
        return { ok: true as const, session };
      } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === 429) {
          state.pending = undefined;
          state.nextRequest = Math.max(state.nextRequest, clock() + cooldown);
          return failure(429);
        }
        if (pending.attempts >= maxAttempts) state.pending = undefined;
        return failure(401);
      } finally {
        state.busy = false;
      }
    },
  };
}

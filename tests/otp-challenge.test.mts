import assert from "node:assert/strict";
import { test } from "node:test";
import { createOtpCoordinator } from "../lib/appwrite/otp-challenge.ts";
import type { OtpIdentity } from "../lib/appwrite/otp-review.ts";

const operator: OtpIdentity = { userId: "operator", email: "fixture+operator@gmail.com", role: "operator" };
const founder: OtpIdentity = { userId: "founder", email: "fixture+founder@gmail.com", role: "founder" };
const validCode = "012345";
function fixture() {
  let now = 1_000_000;
  const calls = { lookup: 0, issue: 0, exchange: 0, discard: 0 };
  const coordinator = createOtpCoordinator(() => now);
  const deps = {
    async lookup(identity: OtpIdentity) {
      calls.lookup++;
      return { $id: identity.userId, email: identity.email, status: true };
    },
    async issue(identity: OtpIdentity) { calls.issue++; return { userId: identity.userId, $id: "provider-token" }; },
    async exchange(tokenId: string, code: string) {
      calls.exchange++;
      assert.equal(tokenId, "provider-token");
      if (code !== validCode) throw new Error("invalid fixture");
      return { userId: operator.userId, secret: "fixture-session", expire: new Date(now + 60_000).toISOString() };
    },
    async discard() { calls.discard++; },
  };
  const request = () => coordinator.request(operator, deps);
  const confirm = (nonce: string | undefined, code = validCode, identity = operator) =>
    coordinator.confirm(identity, nonce, code, deps);
  async function challenge() {
    const result = await request();
    assert.ok(result.ok);
    assert.notEqual(result.nonce, "provider-token");
    return result.nonce;
  }
  return { deps, calls, request, confirm, challenge, advance: (amount: number) => { now += amount; }, coordinator };
}

test("missing, disabled or mismatched accounts cannot issue an email token", async () => {
  for (const change of [{ status: false }, { $id: "wrong" }, { email: founder.email }]) {
    const f = fixture();
    f.deps.lookup = async identity => ({ $id: identity.userId, email: identity.email, status: true, ...change });
    assert.deepEqual(await f.request(), { ok: false, status: 503 });
    assert.equal(f.calls.issue, 0);
  }
  const f = fixture();
  f.deps.lookup = async () => { throw new Error("missing user"); };
  assert.deepEqual(await f.request(), { ok: false, status: 503 });
  assert.equal(f.calls.issue, 0);
});

test("provider token ID stays on server; challenge only authenticates once", async () => {
  const f = fixture();
  const nonce = await f.challenge();
  assert.deepEqual(await f.confirm(undefined), { ok: false, status: 401 });
  assert.deepEqual(await f.confirm("provider-token"), { ok: false, status: 401 });
  assert.deepEqual(await f.confirm(nonce, validCode, founder), { ok: false, status: 401 });
  assert.equal(f.calls.exchange, 0);
  const result = await f.confirm(nonce);
  assert.ok(result.ok);
  assert.equal(result.session.userId, operator.userId);
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.equal(f.calls.exchange, 1);
});

test("cooldown, replacement and per-challenge expiry are enforced", async () => {
  const f = fixture();
  const prior = await f.challenge();
  assert.deepEqual(await f.request(), { ok: false, status: 429 });
  f.advance(60_000);
  const next = await f.challenge();
  assert.notEqual(prior, next);
  assert.deepEqual(await f.confirm(prior), { ok: false, status: 401 });
  f.advance(600_000);
  assert.deepEqual(await f.confirm(next), { ok: false, status: 401 });
  assert.equal(f.calls.exchange, 0);
});

test("five wrong codes exhaust a challenge irrespective of browser retries", async () => {
  const f = fixture();
  const nonce = await f.challenge();
  for (let attempt = 0; attempt < 5; attempt++) {
    assert.deepEqual(await f.confirm(nonce, "999999"), { ok: false, status: 401 });
  }
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.equal(f.calls.exchange, 5);
});

test("a disabled or reassigned directory account cannot exchange a token", async () => {
  const f = fixture();
  const nonce = await f.challenge();
  assert.deepEqual(await f.confirm(nonce, validCode, { ...operator, email: founder.email }), { ok: false, status: 401 });
  f.deps.lookup = async identity => ({ $id: identity.userId, email: identity.email, status: false });
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.equal(f.calls.exchange, 0);
});

test("an unexpected session identity is discarded, not installed or retried", async () => {
  const f = fixture();
  const nonce = await f.challenge();
  const exchange = f.deps.exchange;
  f.deps.exchange = async (id, code) => ({ ...await exchange(id, code), userId: founder.userId });
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.equal(f.calls.discard, 1);
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.equal(f.calls.exchange, 1);
});

test("concurrent issue and exchange attempts are not forwarded twice", async () => {
  const f = fixture();
  const [first, second] = await Promise.all([f.request(), f.request()]);
  assert.ok(first.ok);
  assert.deepEqual(second, { ok: false, status: 429 });
  assert.equal(f.calls.issue, 1);
  const [a, b] = await Promise.all([f.confirm(first.nonce), f.confirm(first.nonce)]);
  assert.ok(a.ok);
  assert.deepEqual(b, { ok: false, status: 429 });
  assert.equal(f.calls.exchange, 1);
});

test("mismatched provider token, missing session secret and restart fail closed", async () => {
  const f = fixture();
  const issue = f.deps.issue;
  f.deps.issue = async identity => ({ ...await issue(identity), userId: founder.userId });
  assert.deepEqual(await f.request(), { ok: false, status: 503 });
  f.advance(60_000);
  f.deps.issue = issue;
  const nonce = await f.challenge();
  assert.deepEqual(await createOtpCoordinator().confirm(operator, nonce, validCode, f.deps), { ok: false, status: 401 });
  const exchange = f.deps.exchange;
  f.deps.exchange = async (id, code) => ({ ...await exchange(id, code), secret: "" });
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
});

test("provider rate limit invalidates a challenge and enforces backoff", async () => {
  const f = fixture();
  const nonce = await f.challenge();
  f.deps.exchange = async () => { throw Object.assign(new Error("rate limited"), { code: 429 }); };
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 429 });
  assert.deepEqual(await f.confirm(nonce), { ok: false, status: 401 });
  assert.deepEqual(await f.request(), { ok: false, status: 429 });
});

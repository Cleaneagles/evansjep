import assert from "node:assert/strict";
import { test } from "node:test";
import { commercialSeat, commercialSeats } from "../lib/commercial-access.ts";
import { approvalView, decide, initialEnquiries, type Enquiry, type Operation, type Seat } from "../lib/commercial-approvals.ts";
import { quoteTotal } from "../lib/commercial-workspace.ts";

const env = {
  EJ_MEMBER_REVIEW: "true", EJ_MEMBER_ORIGIN: "http://127.0.0.1:3000",
  EJ_COMMERCIAL_REVIEW: "true", EJ_APPWRITE_ACCEPTANCE: "true",
  EJ_COMMERCIAL_OPERATOR: "fixture-operator", EJ_COMMERCIAL_FOUNDER: "fixture-founder",
  EJ_COMMERCIAL_SCHOOL: "fixture-school", EJ_COMMERCIAL_COMMUNITY: "fixture-community",
};
const member = { $id: "fixture-operator", status: true, emailVerification: true };
const now = Date.UTC(2026, 11, 1);
function decision(records: Enquiry[], operation: Operation) {
  return { operation, version: records[0].version, id: records[0].id };
}
function apply(records: Enquiry[], seat: Seat, op: Operation, time = now) {
  const result = decide(records, seat, decision(records, op), time);
  if (!result.ok) assert.fail("Expected allowed decision " + op);
  return result.records;
}
function ready() {
  const qualified = apply(initialEnquiries(), "operator", "qualify");
  return apply(qualified, "operator", "essential");
}
function shared() {
  return apply(apply(ready(), "founder", "approve"), "operator", "share");
}
test("only verified, active, assigned identities can enter the isolated commercial review", () => {
  assert.equal(commercialSeat(env, member), "operator");
  assert.equal(commercialSeat(env, { ...member, $id: "fixture-founder" }), "founder");
  for (const user of [null, { ...member, $id: "other" }, { ...member, status: false }, { ...member, emailVerification: false }]) {
    assert.equal(commercialSeat(env, user), null);
  }
  for (const change of [
    { EJ_MEMBER_ORIGIN: "https://example.test" }, { EJ_APPWRITE_ACCEPTANCE: "false" },
    { EJ_MEMBER_REVIEW: "false" }, { EJ_COMMERCIAL_REVIEW: "false" }, { VERCEL: "1" },
    { VERCEL_ENV: "preview" }, { VERCEL_ENV: "production" }, { EJ_COMMERCIAL_FOUNDER: member.$id },
    { EJ_COMMERCIAL_SCHOOL: "" }, { EJ_COMMERCIAL_COMMUNITY: "invalid id" },
  ]) assert.equal(commercialSeats({ ...env, ...change }), null);
});
test("operator triage and independent approval are mandatory, including after revisions", () => {
  const items = initialEnquiries();
  for (const [seat, op] of [["operator", "essential"], ["founder", "qualify"], ["school", "qualify"]] as const) {
    assert.equal(decide(items, seat, decision(items, op), now).ok, false);
  }
  const draft = ready();
  for (const op of ["approve", "share", "agreement", "onboard"] as const) {
    assert.equal(decide(draft, "operator", decision(draft, op), now).ok, false);
  }
  const returned = apply(draft, "founder", "return");
  const next = apply(returned, "operator", "expanded");
  assert.equal(next[0].revisions.length, 2);
  assert.equal(quoteTotal(next[0].revisions[0].proposal), 25000000);
  assert.equal(quoteTotal(next[0].revisions[1].proposal), 32500000);
  assert.equal(decide(next, "operator", decision(next, "share"), now).ok, false);
  assert.equal(approvalView(next, "school", now)[0].revisions.length, 0);
  assert.equal(approvalView(next, "school", now)[0].events, undefined);
  assert.equal(approvalView(next, "school", now).length, 1);
});
test("client scope is limited to its own shared revisions and cannot activate onboarding", () => {
  const items = shared();
  assert.equal(decide(items, "community", decision(items, "confirm"), now).ok, false);
  const change = apply(items, "school", "revise");
  const draft = apply(change, "operator", "expanded");
  const view = approvalView(draft, "school", now)[0];
  assert.equal(view.revisions.length, 1);
  assert.equal(view.revisions[0].proposal.option, "essential");
  assert.equal(view.operations.length, 0);
  const sent = apply(apply(draft, "founder", "approve"), "operator", "share");
  const confirmed = apply(sent, "school", "confirm");
  assert.equal(decide(confirmed, "founder", decision(confirmed, "onboard"), now).ok, false);
  assert.equal(decide(confirmed, "school", decision(confirmed, "agreement"), now).ok, false);
  const agreement = apply(confirmed, "operator", "agreement");
  assert.equal(decide(agreement, "operator", decision(agreement, "onboard"), now).ok, false);
  const done = apply(agreement, "founder", "onboard");
  assert.equal(done[0].stage, "onboarded");
  assert.deepEqual(done[0].events.map((event) => event.version), Array.from({ length: 11 }, (_, i) => i + 2));
  assert.equal(done[0].events.at(-1)?.revision, 2);
  assert.deepEqual(done[1], items[1]);
  assert.equal(items[0].revisions[0].proposal.status, "shared");
});
test("stale, forged and malformed decisions do not change data or audit entries", () => {
  const items = ready();
  const original = structuredClone(items);
  const command = decision(items, "approve");
  const next = apply(items, "founder", "approve");
  assert.deepEqual(decide(next, "founder", command, now), { ok: false, status: 409 });
  for (const input of [null, [], {}, { ...command, amount: 1 }, { ...command, role: "founder" },
    { ...command, operation: "constructor" }, { ...command, version: "3" }, { ...command, version: 1.5 }]) {
    assert.deepEqual(decide(items, "founder", input, now), { ok: false, status: 400 });
  }
  assert.deepEqual(items, original);
});
test("expiry requires a fresh revision before approval, sharing, scope or agreement", () => {
  const review = ready();
  const approved = apply(review, "founder", "approve");
  const sent = apply(approved, "operator", "share");
  const confirmed = apply(sent, "school", "confirm");
  const expires = review[0].revisions[0].expires;
  for (const [items, seat, op] of [[review, "founder", "approve"], [approved, "operator", "share"],
    [sent, "school", "confirm"], [confirmed, "operator", "agreement"]] as const) {
    assert.equal(decide(items, seat, decision(items, op), expires).ok, false);
    assert.equal(apply(items, "operator", "essential", expires)[0].revisions.length, 2);
  }
});
test("declined enquiries close and each revision retains its own quote", () => {
  const closed = apply(initialEnquiries(), "operator", "decline");
  assert.equal(decide(closed, "operator", decision(closed, "qualify"), now).ok, false);
  let items = ready();
  for (let i = 1; i < 8; i++) items = apply(apply(items, "founder", "return"), "operator", "expanded");
  const changes = apply(items, "founder", "return");
  assert.equal(changes[0].revisions.length, 8);
  assert.equal(decide(changes, "operator", decision(changes, "expanded"), now).ok, false);
  assert.equal(changes[0].revisions[0].proposal.option, "essential");
  assert.equal(apply(changes, "operator", "decline")[0].stage, "declined");
});

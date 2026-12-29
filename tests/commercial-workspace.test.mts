import assert from "node:assert/strict";
import { test } from "node:test";
import { clientReasons, executeCommercial, messageOptions, milestoneReasons, paymentSchedule, projectView, quoteTotal, sampleClients, sampleFounder, sampleProjects, type Actor, type Project } from "../lib/commercial-workspace.ts";

const client = (index: number): Actor => ({ role: "client", id: sampleClients[index].id, verified: true });
function apply(projects: readonly Project[], actor: Actor, id: string, action: Record<string, unknown>) {
  const original = projects.find((p) => p.id === id);
  assert.ok(original);
  const result = executeCommercial(projects, actor, { ...action, id, expectedVersion: original.version });
  if (!result.ok) assert.fail(result.error);
  return result.projects;
}
const school = "EJ-SAMPLE-101";
const community = "EJ-SAMPLE-102";
const studio = "EJ-SAMPLE-103";

test("project projections omit founder-only notes, audit, draft quotes, and other clients", () => {
  const projects = sampleProjects();
  assert.equal(projectView(projects, sampleFounder).length, 3);
  assert.equal(projectView(projects, client(0)).length, 1);
  const review = apply(projects, sampleFounder, school, { type: "review" });
  const draft = apply(review, sampleFounder, school, { type: "draft", option: "essential" });
  const [visible] = projectView(draft, client(0));
  assert.equal(visible.id, school);
  assert.equal(visible.stage, "reviewing");
  assert.equal(visible.proposals.length, 0);
  assert.equal(visible.milestones.length, 0);
  assert.equal("owner" in visible, false);
  assert.equal("internalNote" in visible, false);
  assert.equal("audit" in visible, false);
  assert.deepEqual(projectView(projects, { ...sampleFounder, verified: false }), []);
  assert.deepEqual(projectView(projects, { ...sampleFounder, id: client(0).id }), []);
});

test("domain denies cross-client access, forged roles and unsupported commands", () => {
  const p = sampleProjects();
  for (const [actor, action] of [
    [client(0), { id: community, type: "confirm-scope", expectedVersion: 2 }],
    [client(0), { id: school, type: "review", expectedVersion: 1 }],
    [{ ...sampleFounder, id: client(0).id }, { id: school, type: "review", expectedVersion: 1 }],
    [{ ...sampleFounder, verified: false }, { id: school, type: "review", expectedVersion: 1 }],
    [sampleFounder, { id: school, type: "review", expectedVersion: 1, owner: "override" }],
    [sampleFounder, { id: school, type: "draft", expectedVersion: 1, option: "unregistered" }],
    [sampleFounder, { id: school, type: "pay", expectedVersion: 1 }],
    [sampleFounder, { id: school, type: "complete", expectedVersion: 1 }],
    [sampleFounder, { id: school, type: "review", expectedVersion: 0 }],
    [sampleFounder, { id: school, type: "constructor", expectedVersion: 1 }],
    [sampleFounder, { id: school, type: "message", expectedVersion: 1, message: "Free text not allowed" }],
  ] as const) assert.equal(executeCommercial(p, actor, action).ok, false);
  assert.deepEqual(p, sampleProjects());
});

test("proposal changes create immutable shared revisions and client confirmation gates delivery", () => {
  let p: readonly Project[] = sampleProjects();
  p = apply(p, sampleFounder, school, { type: "review" });
  p = apply(p, sampleFounder, school, { type: "draft", option: "essential" });
  p = apply(p, sampleFounder, school, { type: "share" });
  const versionOne = p[0].proposals[0];
  assert.equal(executeCommercial(p, sampleFounder, { type: "start-project", id: school, expectedVersion: p[0].version }).ok, false);
  assert.equal(executeCommercial(p, sampleFounder, { type: "confirm-scope", id: school, expectedVersion: p[0].version }).ok, false);
  p = apply(p, client(0), school, { type: "request-revision", reason: clientReasons[0] });
  p = apply(p, sampleFounder, school, { type: "draft", option: "expanded" });
  assert.equal(projectView(p, client(0))[0].proposals.length, 1);
  p = apply(p, sampleFounder, school, { type: "share" });
  assert.equal(p[0].proposals.length, 2);
  assert.equal(p[0].proposals[0].revision, 1);
  assert.equal(p[0].proposals[0].status, "revision-requested");
  assert.deepEqual(p[0].proposals[0].items, versionOne.items);
  assert.equal(versionOne.status, "shared");
  assert.ok(quoteTotal(p[0].proposals[1]) > quoteTotal(p[0].proposals[0]));
  p = apply(p, client(0), school, { type: "confirm-scope" });
  p = apply(p, sampleFounder, school, { type: "start-project" });
  assert.equal(p[0].stage, "active");
  assert.equal(p[0].proposals[1].status, "confirmed");
  assert.equal(p[0].audit.at(-1)?.version, p[0].version);
});

test("sequential milestone review, rework and completion enforce correct roles and states", () => {
  let p: readonly Project[] = sampleProjects();
  const current = p[2];
  assert.equal(executeCommercial(p, sampleFounder, { id: studio, expectedVersion: current.version, type: "accept-milestone", milestone: "milestone-1" }).ok, false);
  assert.equal(executeCommercial(p, sampleFounder, { id: studio, expectedVersion: current.version, type: "start-milestone", milestone: "milestone-2" }).ok, false);
  p = apply(p, client(2), studio, { type: "revise-milestone", milestone: "milestone-1", reason: milestoneReasons[0] });
  for (let n = 1; n <= 3; n++) {
    const milestone = `milestone-${n}`;
    p = apply(p, sampleFounder, studio, { type: "start-milestone", milestone });
    p = apply(p, sampleFounder, studio, { type: "submit-milestone", milestone });
    p = apply(p, client(2), studio, { type: "accept-milestone", milestone });
  }
  p = apply(p, sampleFounder, studio, { type: "complete" });
  assert.equal(p[2].stage, "completed");
  assert.equal(p[2].milestones.filter((m) => m.status === "accepted").length, 3);
  assert.equal(executeCommercial(p, client(2), { type: "message", message: messageOptions.client[0], id: studio, expectedVersion: p[2].version }).ok, false);
});

test("stale version, role-specific messages and previous objects cannot be mutated", () => {
  const p = sampleProjects();
  const changed = apply(p, client(1), community, { type: "message", message: messageOptions.client[0] });
  assert.equal(p[1].correspondence.length, 0);
  assert.equal(changed[1].correspondence.length, 1);
  assert.equal(executeCommercial(changed, client(1), { id: community, expectedVersion: p[1].version, type: "confirm-scope" }).ok, false);
  assert.equal(executeCommercial(changed, client(1), { id: community, expectedVersion: changed[1].version, type: "message", message: messageOptions.founder[0] }).ok, false);
  assert.deepEqual(projectView(changed, client(0))[0].correspondence, []);
});

test("illustrative billing allocations reconcile exactly in minor units", () => {
  for (const p of sampleProjects()) for (const q of p.proposals) {
    assert.equal(q.currency, "NGN");
    assert.ok(q.items.every((item) => Number.isSafeInteger(item.minor) && item.minor > 0));
    assert.equal(paymentSchedule(q).reduce((total, item) => total + item.minor, 0), quoteTotal(q));
  }
});

test("sample data is freshly instantiated and not shared between resets", () => {
  const a = sampleProjects();
  const b = sampleProjects();
  a[0].milestones = [];
  assert.equal(b[0].milestones.length, 3);
});

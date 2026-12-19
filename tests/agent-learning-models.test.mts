import assert from "node:assert/strict";
import { test } from "node:test";
import { agentDecision, classificationMetrics } from "../lib/agent-learning-models.ts";

const base = {
  authenticated: true,
  inScope: true,
  validArguments: true,
  write: true,
  approved: true,
  dependencyReady: true,
  failed: false,
  idempotent: false,
};

test("approval cannot override authorization or validation", () => {
  assert.equal(agentDecision({ ...base, inScope: false }), "Denied");
  assert.equal(agentDecision({ ...base, authenticated: false }), "Denied");
  assert.equal(agentDecision({ ...base, validArguments: false }), "Denied");
  assert.equal(agentDecision({ ...base, approved: false }), "Awaiting approval");
});

test("dependencies and retry safety gate execution", () => {
  assert.equal(agentDecision({ ...base, dependencyReady: false }), "Waiting for dependency");
  assert.equal(agentDecision({ ...base, failed: true }), "Manual reconciliation required");
  assert.equal(agentDecision({ ...base, failed: true, idempotent: true }), "Retry eligible");
  assert.equal(agentDecision(base), "Eligible for execution");
});

test("classification metrics handle empty denominators", () => {
  assert.deepEqual(classificationMetrics(40, 10, 10, 40), { precision: 0.8, recall: 0.8, accuracy: 0.8 });
  assert.deepEqual(classificationMetrics(0, 0, 0, 0), { precision: null, recall: null, accuracy: null });
});

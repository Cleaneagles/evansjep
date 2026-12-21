import assert from "node:assert/strict";
import { test } from "node:test";
import { boundedAdmission, distributeRequests, quorumOverlap } from "../lib/engineering-models.ts";

test("round robin conserves requests", () => {
  assert.deepEqual(distributeRequests(8, 3), [3, 3, 2]);
  assert.deepEqual(distributeRequests(0, 2), [0, 0]);
});

test("bounded admission conserves requests and limits the queue", () => {
  assert.deepEqual(boundedAdmission(24, 15, 5), { processed: 15, queued: 5, rejected: 4 });
  assert.deepEqual(boundedAdmission(3, 5, 0), { processed: 3, queued: 0, rejected: 0 });
});

test("quorum overlap is a lower bound", () => {
  assert.equal(quorumOverlap(3, 1, 2), 0);
  assert.equal(quorumOverlap(3, 2, 2), 1);
  assert.equal(quorumOverlap(3, 3, 3), 3);
});

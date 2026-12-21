import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheLatency, serialAvailability, transactionOutcome } from "../lib/engineering-models.ts";

test("cache latency respects hit and miss endpoints", () => {
  assert.equal(cacheLatency(0, 5, 100), 100);
  assert.equal(cacheLatency(100, 5, 100), 5);
  assert.equal(cacheLatency(50, 5, 100), 52.5);
});

test("serial availability declines with additional dependencies", () => {
  assert.ok(Math.abs(serialAvailability(99.9, 1) - 99.9) < 0.00001);
  assert.ok(serialAvailability(99.9, 3) < serialAvailability(99.9, 2));
});

test("transactions commit or preserve the original balance", () => {
  assert.equal(transactionOutcome(100, 30, true), 70);
  assert.equal(transactionOutcome(100, 30, false), 100);
  assert.equal(transactionOutcome(100, 150, true), 100);
  assert.equal(transactionOutcome(100, 100, true), 0);
});

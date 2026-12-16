import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons, pathways, queueBacklog, simulateIdempotency } from "../lib/engineering-lessons.ts";
test("14 unique lesson routes and complete learning pathways", () => {
  assert.equal(lessons.length, 14);
  assert.equal(new Set(lessons.map((x) => x.id)).size, 14);
  assert.equal(new Set(pathways.flatMap((x) => [...x.ids])).size, 14);
  assert.ok(pathways.every((p) => p.ids.every((id) => lessons.some((l) => l.id === id))));
});
test("learning lab models queue growth and idempotency", () => {
  assert.equal(queueBacklog(6, 4, 10), 20);
  assert.equal(queueBacklog(4, 6, 10), 0);
  assert.match(simulateIdempotency(true, true), /Conflict/);
  assert.match(simulateIdempotency(true, false), /no duplicate/);
});

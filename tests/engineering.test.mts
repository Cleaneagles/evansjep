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
import { curriculum } from "../lib/learning-curriculum.ts";
import { runInNewContext } from "node:vm";
test("all curriculum modules have assessments and acyclic prerequisites; executable examples pass", () => {
  assert.equal(Object.keys(curriculum).length, 14);
  function visit(id: string, seen = new Set<string>()) {
    assert.ok(!seen.has(id));
    const curr = curriculum[id];
    assert.ok(curr);
    for (const dep of curr.prerequisites) visit(dep, new Set([...seen, id]));
  }
  for (const lesson of lessons) {
    const value = curriculum[lesson.id];
    assert.ok(value.minutes > 0);
    assert.ok(value.options[value.correct]);
    visit(lesson.id);
    if (value.code)
      runInNewContext(
        value.code,
        { console: { assert: (condition: boolean) => assert.ok(condition) } },
        { timeout: 1000 },
      );
  }
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { lessons, pathways, queueBacklog, simulateIdempotency } from "../lib/engineering-lessons.ts";
test("21 unique lesson routes and complete learning pathways", () => {
  assert.equal(lessons.length, 21);
  assert.equal(new Set(lessons.map((x) => x.id)).size, lessons.length);
  assert.equal(new Set(pathways.flatMap((x) => [...x.ids])).size, lessons.length);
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
  assert.equal(Object.keys(curriculum).length, lessons.length);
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

import { orderJourney, learningJourneys } from "../lib/learning-journeys.ts";
import { errorBudget, retrievalMetrics, releaseDecision } from "../lib/engineering-models.ts";

test("every journey is prerequisite-complete, ordered, and collectively covers every lesson", () => {
  const all = new Set<string>();
  for (const journey of learningJourneys) {
    const ids = orderJourney(journey.goals);
    assert.equal(new Set(ids).size, ids.length);
    for (const [index, id] of ids.entries()) {
      all.add(id);
      for (const prerequisite of curriculum[id].prerequisites)
        assert.ok(ids.indexOf(prerequisite) >= 0 && ids.indexOf(prerequisite) < index);
    }
  }
  assert.equal(all.size, lessons.length);
  assert.throws(() => orderJourney(["unknown"]), /Unknown/);
});

test("synthetic service objective, retrieval and release models preserve their edge states", () => {
  const budget = errorBudget(10000, 12, 9990);
  assert.equal(budget.allowed, 10);
  assert.equal(budget.remaining, -2);
  assert.equal(budget.meets, false);
  assert.ok(Math.abs((budget.successPercent ?? 0) - 99.88) < 0.00001);
  assert.equal(errorBudget(10000, 10, 9990).meets, true);
  assert.equal(errorBudget(0, 0, 9990).meets, null);
  assert.deepEqual(retrievalMetrics(4, 3, 2), { precision: .6, recall: .75 });
  assert.deepEqual(retrievalMetrics(4, 0, 0), { precision: null, recall: 0 });
  assert.equal(retrievalMetrics(0, 0, 0).recall, null);
  assert.equal(releaseDecision(true, true, false, false, null), "Hold promotion");
  assert.equal(releaseDecision(true, true, true, false, null), "Eligible for authorized promotion");
  assert.equal(releaseDecision(true, true, true, true, null), "Await live verification");
  assert.equal(releaseDecision(true, true, true, true, false), "Recover and verify");
  assert.equal(releaseDecision(true, true, true, true, true), "Live verification passed");
});

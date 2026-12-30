import assert from "node:assert/strict";
import test from "node:test";
import { estimateOffer, findStudioProject, parseStudioProgress, STUDIO_FIELD_LIMIT, studioBrief, studioProjects } from "../lib/practice-studio.ts";
import { startingPoints } from "../lib/starting-points.ts";

test("studio projects cover every registered starting point with applied instruction", () => {
  assert.deepEqual([...studioProjects.map((p) => p.id)].sort(), [...startingPoints.map((p) => p.id)].sort());
  for (const p of studioProjects) {
    assert.equal(findStudioProject(p.id), p);
    assert.equal(p.steps.length, 3);
    assert.equal(p.fields.length, 4);
    assert.equal(new Set(p.fields.map((field) => field.id)).size, p.fields.length);
    assert.equal(p.review.length, 3);
    assert.equal(p.question.options.length, 3);
    assert.ok(p.question.correct >= 0 && p.question.correct < p.question.options.length);
    assert.ok(p.fields.every((field) => field.example.length > 0 && field.example.length <= STUDIO_FIELD_LIMIT));
    assert.ok(p.resources.every((resource) => resource.href.startsWith("/")));
  }
  assert.equal(findStudioProject("unknown"), undefined);
});

test("completion storage accepts known identifiers once and rejects malformed or oversized data", () => {
  assert.deepEqual(parseStudioProgress('["business","skills","business","unknown",{}]'), ["skills", "business"]);
  for (const raw of ["null", "{}", "bad", " ".repeat(1001)]) assert.deepEqual(parseStudioProgress(raw), []);
  assert.deepEqual(parseStudioProgress('["__proto__"]'), []);
});

test("brief serialization uses only canonical fields, bounds text and labels missing answers", () => {
  const project = studioProjects[0];
  const brief = studioBrief(project, { capability: "  Synthetic input  ", schedule: "A".repeat(2000), hidden: "UNREGISTERED" });
  assert.ok(brief.includes("Synthetic input"));
  assert.ok(brief.includes("A".repeat(STUDIO_FIELD_LIMIT)));
  assert.ok(!brief.includes("A".repeat(STUDIO_FIELD_LIMIT + 1)));
  assert.ok(!brief.includes("UNREGISTERED"));
  assert.ok(brief.includes("Not yet completed"));
  assert.ok(brief.includes("Not reviewed, certified or submitted"));
});

test("offer calculator uses exact minor units and rounds break-even upward", () => {
  assert.deepEqual(estimateOffer({ price: "5000", variableCost: "2500", fixedCost: "30000", units: "20" }), {
    contribution: 250000, sales: 10000000, totalCost: 8000000, result: 2000000, breakEvenUnits: 12,
  });
  assert.deepEqual(estimateOffer({ price: "1.25", variableCost: "0.45", fixedCost: "2.01", units: "3" }), {
    contribution: 80, sales: 375, totalCost: 336, result: 39, breakEvenUnits: 3,
  });
});

test("offer calculator handles zero margin, loss and invalid or unsafe inputs", () => {
  const base = { price: "10", variableCost: "10", fixedCost: "1", units: "3" };
  assert.equal(estimateOffer(base)?.breakEvenUnits, null);
  assert.equal(estimateOffer({ ...base, price: "5" })?.result, -1600);
  assert.equal(estimateOffer({ ...base, fixedCost: "0", units: "0" })?.breakEvenUnits, 0);
  for (const price of ["", "-1", "NaN", "1e5", "1.234", "9999999999"]) assert.equal(estimateOffer({ ...base, price }), null);
  assert.equal(estimateOffer({ ...base, units: "1.5" }), null);
  assert.equal(estimateOffer({ ...base, price: "999999999.99", units: "999999" }), null);
});

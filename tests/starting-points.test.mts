import assert from "node:assert/strict";
import { test } from "node:test";
import { changeRoadmapProgress, findStartingPoint, parseRoadmapProgress, roadmapWorksheet, startingPoints } from "../lib/starting-points.ts";

test("six starting points contain distinct four-stage roadmaps and existing internal destinations", () => {
  assert.equal(startingPoints.length, 6);
  assert.equal(new Set(startingPoints.map((point) => point.id)).size, 6);
  for (const point of startingPoints) {
    assert.equal(point.steps.length, 4);
    assert.equal(new Set(point.steps.map((step) => step.id)).size, 4);
    assert.ok(point.steps.every((step) => step.action && step.deliverable));
    assert.ok(point.next.href.startsWith("/"));
  }
  assert.equal(findStartingPoint("invalid"), undefined);
});

test("roadmap state accepts only registered goals and steps and safely handles corrupt storage", () => {
  assert.deepEqual(parseRoadmapProgress("invalid"), {});
  assert.deepEqual(parseRoadmapProgress("[]"), {});
  assert.deepEqual(parseRoadmapProgress(JSON.stringify({ business: ["market", "invalid", "market", "opportunity"], invalid: ["other"] })), { business: ["opportunity", "market"] });
  assert.deepEqual(parseRoadmapProgress(" ".repeat(16001)), {});
  const first = changeRoadmapProgress({}, "business", "market", true);
  const second = changeRoadmapProgress(first, "skills", "baseline", true);
  assert.deepEqual(second, { business: ["market"], skills: ["baseline"] });
  assert.deepEqual(changeRoadmapProgress(second, "business", "market", false), { skills: ["baseline"] });
  assert.deepEqual(changeRoadmapProgress(second, "business", "unknown", true), second);
});

test("worksheets contain real guidance and only the selected roadmap status", () => {
  const point = findStartingPoint("business");
  assert.ok(point);
  const worksheet = roadmapWorksheet(point, ["market"], "https://evansjep.vercel.app");
  assert.match(worksheet, /EVANS JEP — Start a business/);
  assert.match(worksheet, /Understand your market\nStatus: Complete/);
  assert.match(worksheet, /Define the opportunity\nStatus: To do/);
  assert.match(worksheet, /My notes \(keep private\)/);
  assert.match(worksheet, /https:\/\/evansjep\.vercel\.app\/collaboration\/business/);
  const officialWorksheet = roadmapWorksheet(point, ["market"], "https://www.evansjep.com");
  assert.match(officialWorksheet, /https:\/\/www\.evansjep\.com\/collaboration\/business/);
  assert.doesNotMatch(officialWorksheet, /evansjep\.vercel\.app/);
});

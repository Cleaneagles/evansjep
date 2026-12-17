import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readingSnapshot,
  searchReading,
  sectionRecords,
  readingPath,
} from "../lib/editorial-distribution.ts";
import type { EditorialRevision } from "../lib/editorial-workflow.ts";
import { parseEquation, parseFlow } from "../lib/editorial-notation.ts";
const now = new Date("2026-12-16T12:00:00Z");
const fixture = (
  slug: string,
  kind: EditorialRevision["document"]["kind"] = "essay",
): EditorialRevision => ({
  slug,
  revision: 4,
  status: "published",
  owner: "editor",
  lastEditor: "editor",
  actor: "admin",
  operation: "publish",
  at: now.toISOString(),
  approvalRef: "synthetic review",
  publishAt: now.toISOString(),
  document: {
    kind,
    title: "Synthetic " + slug,
    summary: "Synthetic preview",
    author: "Fixture team",
    attribution: "editorial",
    body: "Read queue capacity",
    references: [],
    topics: [],
    scripture: ["Genesis 1:1"],
    related: ["draft", "withdrawn", "future", "book"],
    classification: "instructional",
  },
});
test("specialist surfaces and search share one latest, approved, time-eligible projection", () => {
  const rows = [
    fixture("article", "technical-article"),
    fixture("book", "book"),
    fixture("study", "biblical-study"),
    fixture("annual", "annual-declaration"),
    fixture("essay"),
    fixture("withdrawn"),
    { ...fixture("withdrawn"), revision: 5, status: "archived" as const },
    { ...fixture("draft"), status: "draft" as const },
    { ...fixture("future"), publishAt: "2070-01-01T00:00:00Z" },
  ];
  const snapshot = readingSnapshot(rows, now);
  assert.equal(snapshot.length, 5);
  assert.equal(sectionRecords(snapshot, "engineering")[0].slug, "article");
  assert.equal(sectionRecords(snapshot, "books")[0].slug, "book");
  assert.equal(sectionRecords(snapshot, "scripture")[0].slug, "study");
  assert.equal(sectionRecords(snapshot, "annual")[0].slug, "annual");
  assert.equal(sectionRecords(snapshot, "insights")[0].slug, "essay");
  assert.equal(searchReading(snapshot, { q: "queue capacity", section: "engineering" }).length, 1);
  assert.equal(searchReading(snapshot, { q: "draft" }).length, 0);
  assert.equal(searchReading(snapshot, { section: "__proto__" }).length, 0);
  assert.deepEqual(snapshot.find((x) => x.slug === "article")?.related, ["book"]);
  assert.ok(!JSON.stringify(snapshot).includes("approvalRef"));
  assert.equal(readingPath("article"), "/editorial-library/article");
});
test("bounded notation parses simple equation and ordered steps, never executes markup", () => {
  assert.deepEqual(parseEquation("x^2 + 3 = y"), [
    { kind: "identifier", value: "x", power: "2" },
    { kind: "operator", value: "+" },
    { kind: "number", value: "3" },
    { kind: "operator", value: "=" },
    { kind: "identifier", value: "y" },
  ]);
  assert.deepEqual(parseFlow("Receive request\nValidate\nRespond"), [
    "Receive request",
    "Validate",
    "Respond",
  ]);
  for (const bad of ["x^", "x^^2", "<script>alert(1)</script>", "x^9999", "a".repeat(181), "1."])
    assert.equal(parseEquation(bad), null);
  for (const bad of ["Only one", "A\nA", "A\n<img src=x>", "A\nB\tC", "A\n" + "B".repeat(101)])
    assert.equal(parseFlow(bad), null);
});

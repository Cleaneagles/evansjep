import { test } from "node:test";
import assert from "node:assert/strict";
import { creation, pillars, collections, subjects } from "../lib/divine-architecture/catalog.ts";
import { studies, publicStudies } from "../lib/divine-architecture/studies.ts";
import { readingRecords, relatedReadings, scriptureLink } from "../lib/divine-architecture/reading.ts";
test("recovered taxonomy retains exact record cardinalities and resolved reading paths", () => {
  assert.deepEqual(
    [creation.length, pillars.length, collections.length, subjects.length, studies.length],
    [15, 12, 15, 31, 12],
  );
  assert.equal(readingRecords.length, 85);
  assert.ok(readingRecords.every((r) => r.reference && r.href.startsWith("/divine-architecture")));
  assert.equal(new Set(readingRecords.map((r) => r.id)).size, readingRecords.length);
  assert.equal(publicStudies(studies).length, 0);
  assert.equal(subjects.find((s) => s.name === "Jesus Christ")?.kind, "christology");
  assert.ok(relatedReadings(readingRecords[0]).length);
  assert.match(scriptureLink("Genesis 1:1"), /^https:\/\/www.biblegateway.com\/passage\//);
});
import { readingPathways, crossReferences } from "../lib/divine-architecture/reading.ts";
test("structured pathways reference established records and related chapter ranges", () => {
  assert.ok(readingPathways.every((p) => p.ids.every((id) => readingRecords.some((r) => r.id === id))));
  const first = readingRecords.find((r) => r.id === "creation:image");
  assert.ok(first);
  const refs = crossReferences(first);
  assert.ok(refs.some((r) => r.id === "pillar:identity"));
  assert.ok(refs.every((r) => r.id !== first.id));
});

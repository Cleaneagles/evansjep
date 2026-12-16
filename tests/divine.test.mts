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

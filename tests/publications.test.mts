import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { publicationPath, publicPublications, readingMinutes } from "../lib/publication-schema.ts";

const fixtures = JSON.parse(
  readFileSync(new URL("./fixtures/publications.json", import.meta.url), "utf8"),
);

test("only approved records are returned, sorted newest first", () => {
  const approved = publicPublications(fixtures);
  assert.deepEqual(approved.map(publicationPath), [
    "/research/fixture-research",
    "/thinking/fixture-essay",
  ]);
  assert.equal(readingMinutes(approved[1]), 1);
});

test("malformed slugs, paths, dates, references and section anchors fail validation", () => {
  const essay = fixtures[0];
  assert.throws(() => publicPublications([{ ...essay, slug: "../bad" }]));
  assert.throws(() => publicPublications([...fixtures, essay]), /Duplicate publication path/);
  assert.throws(
    () => publicPublications([{ ...essay, revised: "2024-03-01" }]),
    /Invalid revision date/,
  );
  assert.throws(() =>
    publicPublications([{ ...essay, references: [{ label: "Bad", url: "javascript:void(0)" }] }]),
  );
  assert.throws(
    () => publicPublications([{ ...essay, sections: [essay.sections[0], essay.sections[0]] }]),
    /Duplicate section ID/,
  );
  assert.throws(
    () =>
      publicPublications([
        { ...essay, related: [fixtures[2]].map(({ collection, slug }) => ({ collection, slug })) },
        fixtures[2],
      ]),
    /Invalid related publication/,
  );
});


test("future publication, approval and revision dates are withheld from the public projection", () => {
  const [essay, research] = fixtures;
  const futureResearch = { ...research, firstPublished: "2027-01-01", approval: { status: "approved", date: "2027-01-01" } };
  const before = publicPublications([essay, futureResearch], "2026-12-28");
  assert.deepEqual(before.map(publicationPath), ["/thinking/fixture-essay"]);
  assert.deepEqual(before[0].related, []);
  assert.equal(publicPublications([essay, futureResearch], "2027-01-01").length, 2);
  const approvedLater = { ...essay, related: [], approval: { status: "approved", date: "2027-01-01" } };
  assert.equal(publicPublications([approvedLater], "2026-12-28").length, 0);
  assert.equal(publicPublications([{ ...essay, related: [], revised: "2027-01-01" }], "2026-12-28").length, 0);
});

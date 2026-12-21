import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicBooks, catalogueSearch } from "../lib/book-catalogue.ts";
const fixture = JSON.parse(readFileSync(new URL("./fixtures/books.json", import.meta.url), "utf8"));
test("catalogue excludes drafts and pending editions, supports filters and rejects unsafe file URLs", () => {
  const books = publicBooks(fixture, Date.parse("2026-12-16"));
  assert.equal(books.length, 1);
  assert.equal(books[0].editions.length, 1);
  assert.equal(catalogueSearch(books, "engineering", "pdf").length, 1);
  assert.equal(catalogueSearch(books, "engineering", "epub").length, 0);
  const bad = structuredClone(fixture);
  bad[0].editions[0].file = "/free-books/../private.pdf";
  assert.throws(() => publicBooks(bad));
});

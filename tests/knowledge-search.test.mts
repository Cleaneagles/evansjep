import assert from "node:assert/strict";
import { test } from "node:test";
import { knowledgeHref, readKnowledgeFilters, searchKnowledge, type KnowledgeResource } from "../lib/knowledge-search.ts";

const records: KnowledgeResource[] = [
  { id: "a", title: "Systems architecture", description: "Boundary lesson", category: "Technical", href: "/engineering/architecture", kind: "lesson", source: "engineering" },
  { id: "b", title: "An essay", description: "A systems architecture discussion", category: "Research", href: "/research/example", kind: "publication", source: "research", author: "Test reviewer", date: "2025-01-01" },
  { id: "c", title: "Écriture", description: "Book metadata", category: "Book", href: "/books/example", kind: "book", source: "publications", date: "2026-01-01" },
];

test("public metadata search ranks titles, searches authors and normalizes accents", () => {
  const result = searchKnowledge(records, readKnowledgeFilters({ q: "systems architecture" }));
  assert.deepEqual(result.entries.map(record => record.id), ["a", "b"]);
  assert.equal(searchKnowledge(records, readKnowledgeFilters({ q: "test reviewer" })).entries[0].id, "b");
  assert.equal(searchKnowledge(records, readKnowledgeFilters({ q: "ecriture" })).entries[0].id, "c");
});

test("publication filtering includes research while sorting dates before undated items", () => {
  const result = searchKnowledge(records, readKnowledgeFilters({ source: "publications", sort: "newest" }));
  assert.deepEqual(result.entries.map(record => record.id), ["c", "b"]);
  assert.deepEqual(searchKnowledge(records, readKnowledgeFilters({ source: "research" })).entries.map(record => record.id), ["b"]);
});

test("bounded filters and pagination preserve URL state", () => {
  const filters = readKnowledgeFilters({ q: "  abc  ", source: "unknown", sort: "newest", page: "999999" });
  assert.equal(filters.source, "all");
  assert.equal(filters.q, "abc");
  assert.equal(knowledgeHref("/archive", filters, 2), "/archive?q=abc&sort=newest&page=2");
  const many = Array.from({ length: 25 }, (_, i) => ({ ...records[0], id: String(i) }));
  const result = searchKnowledge(many, readKnowledgeFilters({ page: "999999" }));
  assert.equal(result.page, 3);
  assert.equal(result.entries.length, 1);
  assert.equal(readKnowledgeFilters({ page: "Infinity", q: ["a", "b"] }).page, 1);
});

test("professional discovery excludes faith by default and preserves deliberate scope in links", () => {
  const faith: KnowledgeResource = { id: "faith", title: "Faith", description: "Scripture reference", category: "Faith", href: "/faith", kind: "destination", source: "scripture" };
  const all = [...records, faith];
  const defaultFilters = readKnowledgeFilters({}, "professional");
  assert.equal(defaultFilters.source, "professional");
  assert.equal(searchKnowledge(all, defaultFilters).total, 3);
  assert.equal(searchKnowledge(all, readKnowledgeFilters({ source: "invalid" }, "professional")).total, 3);
  assert.deepEqual(searchKnowledge(all, readKnowledgeFilters({ source: "scripture" }, "professional")).entries, [faith]);
  const explicitlyAll = readKnowledgeFilters({ source: "all" }, "professional");
  assert.equal(searchKnowledge(all, explicitlyAll).total, 4);
  assert.equal(knowledgeHref("/discover", explicitlyAll, 2), "/discover?source=all&page=2");
  assert.equal(knowledgeHref("/discover", defaultFilters, 2), "/discover?page=2");
});

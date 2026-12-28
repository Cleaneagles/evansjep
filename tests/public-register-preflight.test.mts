import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { verifyPublicRegisters } from "../lib/public-register-preflight.ts";

const writings = JSON.parse(readFileSync(new URL("./fixtures/publications.json", import.meta.url), "utf8"));
const books = JSON.parse(readFileSync(new URL("./fixtures/books.json", import.meta.url), "utf8"));
const now = Date.parse("2026-12-28T12:00:00Z");
const approved = writings.slice(0, 2);
const approvedBook = { ...books[0], editions: books[0].editions.filter((e: { status: string }) => e.status === "approved") };

test("empty and eligible public sources pass", () => {
  assert.deepEqual(verifyPublicRegisters([], [], now), { publications: 0, books: 0 });
  assert.deepEqual(verifyPublicRegisters(approved, [approvedBook], now), { publications: 2, books: 1 });
});

test("rejects drafts, future revisions, future approvals, and malformed writing sources", () => {
  assert.throws(() => verifyPublicRegisters(writings, [], now), /ineligible record/);
  assert.throws(() => verifyPublicRegisters([{ ...approved[0], related: [], revised: "2027-01-01" }], [], now), /ineligible record/);
  assert.throws(() => verifyPublicRegisters([{ ...approved[0], related: [], approval: { status: "approved", date: "2027-01-01" } }], [], now), /ineligible record/);
  assert.throws(() => verifyPublicRegisters([{ title: "invalid" }], [], now));
});

test("rejects unpublished books, scheduled and unapproved editions", () => {
  assert.throws(() => verifyPublicRegisters([], books, now), /ineligible record/);
  assert.throws(() => verifyPublicRegisters([], [{ ...approvedBook, publishedAt: "2027-01-01T00:00:00Z" }], now), /ineligible record/);
  assert.throws(() => verifyPublicRegisters([], [books[0]], now), /unapproved edition/);
  assert.throws(() => verifyPublicRegisters([], [{ ...approvedBook, editions: [{ ...approvedBook.editions[0], status: "retired" }] }], now), /unapproved edition/);
});

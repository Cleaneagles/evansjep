import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mutateEditorial,
  editorialList,
  editorialHistory,
  publicEditorial,
  type EditorialDocument,
  type EditorialRevision,
  type EditorialStore,
} from "../lib/editorial-workflow.ts";
import { WorkspaceError } from "../lib/workspace.ts";
const editor = { id: "editor-a", verified: true, labels: ["ej-editor"] },
  other = { id: "editor-b", verified: true, labels: ["ej-editor"] },
  admin = { id: "admin", verified: true, labels: ["ej-admin"] },
  member = { id: "member", verified: true, labels: [] };
const doc: EditorialDocument = {
  kind: "technical-article",
  title: "Synthetic editorial fixture",
  summary: "Harmless review fixture",
  author: "Test editorial team",
  attribution: "editorial",
  body: "Synthetic draft text. **Markdown**.",
  references: [{ title: "Reference", url: "https://example.com" }],
  related: [],
  topics: ["test"],
  scripture: [],
  classification: "instructional",
};
const now = new Date("2026-12-16T12:00:00Z");
const status = (code: number) => (e: unknown) => e instanceof WorkspaceError && e.status === code;
function fixture(): EditorialStore {
  const all: EditorialRevision[] = [];
  return {
    async latest(slug) {
      return all.filter((r) => r.slug === slug).sort((a, b) => b.revision - a.revision)[0] ?? null;
    },
    async list() {
      const m = new Map<string, EditorialRevision>();
      for (const r of all) m.set(r.slug, r);
      return [...m.values()];
    },
    async history(slug) {
      return all.filter((r) => r.slug === slug);
    },
    async append(r) {
      if (all.some((x) => x.slug === r.slug && x.revision === r.revision)) return false;
      all.push(structuredClone(r));
      return true;
    },
  };
}
test("editorial lifecycle: ownership, independent approval, scheduled public projection and withdrawal", async () => {
  const s = fixture(),
    slug = "synthetic";
  await assert.rejects(
    mutateEditorial(s, member, { action: "create", slug, document: doc }, now),
    status(403),
  );
  const draft = await mutateEditorial(s, editor, { action: "create", slug, document: doc }, now);
  assert.deepEqual(publicEditorial([draft], now), []);
  assert.deepEqual(await editorialList(s, other), []);
  await assert.rejects(editorialHistory(s, other, slug), status(404));
  await assert.rejects(
    mutateEditorial(s, other, { action: "edit", slug, revision: 1, document: doc }),
    status(404),
  );
  await assert.rejects(mutateEditorial(s, admin, { action: "publish", slug, revision: 1 }), status(409));
  const review = await mutateEditorial(s, editor, { action: "submit", slug, revision: 1 }, now);
  await assert.rejects(
    mutateEditorial(s, editor, {
      action: "approve",
      slug,
      revision: 2,
      reviewed: true,
      evidence: "Synthetic approval",
    }),
    status(403),
  );
  await assert.rejects(
    mutateEditorial(
      s,
      { ...editor, labels: ["ej-admin"] },
      { action: "approve", slug, revision: 2, reviewed: true, evidence: "Synthetic approval" },
    ),
    status(403),
  );
  assert.equal(review.status, "review");
  const approved = await mutateEditorial(s, admin, {
    action: "approve",
    slug,
    revision: 2,
    reviewed: true,
    evidence: "Fixture review",
  });
  assert.deepEqual(publicEditorial([approved], now), []);
  const publish = await mutateEditorial(
    s,
    admin,
    { action: "publish", slug, revision: 3, publishAt: "2026-12-17T12:00:00Z" },
    now,
  );
  assert.equal(publicEditorial([publish], now).length, 0);
  const projection = publicEditorial([publish], new Date("2026-12-17T12:00:01Z"));
  assert.equal(projection[0].title, doc.title);
  assert.ok(!("owner" in projection[0]) && !JSON.stringify(projection).includes("Fixture review"));
  const revision = await mutateEditorial(s, editor, { action: "revise", slug, revision: 4 }, now);
  assert.deepEqual(publicEditorial([publish, revision], new Date("2026-12-18")), []);
  assert.equal((await editorialHistory(s, editor, slug)).length, 5);
  await assert.rejects(mutateEditorial(s, editor, { action: "submit", slug, revision: 4 }), status(409));
});
test("strict editorial metadata and conflict handling forbid forged status, wrong attribution, invalid URL and duplicate slug", async () => {
  const s = fixture(),
    slug = "synthetic";
  for (const document of [
    { ...doc, author: "Evans Jep" },
    { ...doc, references: [{ title: "Bad", url: "javascript:alert(1)" }] },
    { ...doc, kind: "biblical-study" },
    { ...doc, status: "published" },
  ])
    await assert.rejects(mutateEditorial(s, editor, { action: "create", slug, document }), status(400));
  const results = await Promise.allSettled([
    mutateEditorial(s, editor, { action: "create", slug, document: doc }),
    mutateEditorial(s, editor, { action: "create", slug, document: doc }),
  ]);
  assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
  const edit = await mutateEditorial(s, editor, {
    action: "edit",
    slug,
    revision: 1,
    document: { ...doc, body: "New draft text" },
  });
  assert.equal(edit.revision, 2);
  assert.equal((await editorialHistory(s, admin, slug))[0].document.body, doc.body);
});

test("public projection never exposes a related unpublished slug", () => {
  const record: EditorialRevision = {
    slug: "published",
    revision: 1,
    status: "published",
    document: { ...doc, related: ["private-draft", "published"] },
    owner: "editor-a",
    lastEditor: "editor-a",
    actor: "admin",
    operation: "publish",
    at: now.toISOString(),
    approvalRef: "Synthetic consent",
    publishAt: now.toISOString(),
  };
  const draft = {
    ...record,
    slug: "private-draft",
    status: "draft" as const,
    approvalRef: "",
    publishAt: "",
  };
  const visible = publicEditorial([record, draft], now);
  assert.equal(visible.length, 1);
  assert.deepEqual(visible[0].related, []);
  assert.ok(!JSON.stringify(visible).includes("private-draft"));
});

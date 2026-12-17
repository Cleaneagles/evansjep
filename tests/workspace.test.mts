import { test } from "node:test";
import assert from "node:assert/strict";
import {
  executeWorkspace,
  forumView,
  ownerInquiries,
  reviewQueue,
  participation,
  inquiryConversation,
  workspaceAudit,
  type WorkspaceAudit,
  type Correspondence,
  WorkspaceError,
  type RecordKind,
  type ForumRecord,
  type Inquiry,
  type WorkspaceStore,
  type Filters,
} from "../lib/workspace.ts";
type Row<K extends RecordKind> = K extends "forum" ? ForumRecord : Inquiry;
function fixture(): WorkspaceStore {
  const collections = { forum: new Map<string, ForumRecord>(), inquiry: new Map<string, Inquiry>() };
  const rate = new Set<string>();
  const events: WorkspaceAudit[] = [];
  const messages: Correspondence[] = [];
  let id = 0;
  const map = <K extends RecordKind>(kind: K) => collections[kind] as Map<string, Row<K>>;
  return {
    newId: () => String(++id),
    async list<K extends RecordKind>(kind: K, filter: Filters) {
      return [...map(kind).values()].filter((r) =>
        Object.entries(filter).every(([k, v]) =>
          Object.entries(r).some(([rk, rv]) => rk === k && rv === v),
        ),
      );
    },
    async get<K extends RecordKind>(kind: K, id: string) {
      return map(kind).get(id) ?? null;
    },
    async insert<K extends RecordKind>(kind: K, record: Row<K>, guards: readonly ForumRecord[] = []) {
      if (guards.some((g) => collections.forum.get(g.id) !== g))
        throw new WorkspaceError(409, "Parent changed");
      map(kind).set(record.id, record);
    },
    async update<K extends RecordKind>(
      kind: K,
      id: string,
      record: Partial<Row<K>>,
      expected: Row<K>,
      audit: WorkspaceAudit,
      guards: readonly ForumRecord[] = [],
    ) {
      if (guards.some((g) => collections.forum.get(g.id) !== g))
        throw new WorkspaceError(409, "Parent changed");
      const old = map(kind).get(id);
      if (old !== expected) throw new WorkspaceError(409, "changed");
      if (old) {
        map(kind).set(id, { ...old, ...record });
        events.push(audit);
      }
    },
    async correspondence(id) {
      return messages.filter((x) => x.inquiryId === id);
    },
    async appendCorrespondence(record, expected, audit) {
      if (collections.inquiry.get(expected.id) !== expected) throw new WorkspaceError(409, "changed");
      messages.push(record);
      events.push(audit);
    },
    async audit() {
      return events;
    },
    async claim(actor, action, slot) {
      const key = JSON.stringify([actor, action, slot]);
      if (rate.has(key)) return false;
      rate.add(key);
      return true;
    },
  };
}
const a = { id: "member-a", verified: true, labels: [] };
const b = { id: "member-b", verified: true, labels: [] };
const mod = { id: "moderator", verified: true, labels: ["ej-moderator"] };
const admin = { id: "admin", verified: true, labels: ["ej-admin"] };
const guest = { id: "guest", verified: false, labels: [] };
const now = 1736000000000;
const reject = (status: number) => (error: unknown) =>
  error instanceof WorkspaceError && error.status === status;
test("moderation, nested replies, rate gates and invalid/unauthorized operations", async () => {
  const s = fixture();
  const payload = {
    action: "thread",
    topic: "engineering",
    title: "Synthetic thread",
    body: "Synthetic discussion for testing.",
  };
  await assert.rejects(executeWorkspace(s, guest, payload, now), reject(403));
  await assert.rejects(executeWorkspace(s, a, { ...payload, owner: b.id }, now), reject(400));
  const t = await executeWorkspace(s, a, payload, now);
  assert.deepEqual((await forumView(s, b, "engineering")).threads, []);
  await assert.rejects(executeWorkspace(s, a, payload, now), reject(429));
  await assert.rejects(
    executeWorkspace(s, a, { action: "moderate", id: t.id, decision: "published" }, now),
    reject(403),
  );
  await executeWorkspace(s, mod, { action: "moderate", id: t.id, decision: "published" }, now);
  assert.equal((await forumView(s, b, "engineering")).threads[0].id, t.id);
  const reply = await executeWorkspace(
    s,
    b,
    { action: "reply", threadId: t.id, body: "A synthetic reply." },
    now,
  );
  assert.deepEqual((await forumView(s, a, "engineering")).replies, []);
  await executeWorkspace(s, mod, { action: "moderate", id: reply.id, decision: "published" }, now);
  const nested = await executeWorkspace(
    s,
    a,
    { action: "reply", threadId: t.id, parentId: reply.id, body: "A synthetic nested response." },
    now,
  );
  await executeWorkspace(s, mod, { action: "moderate", id: nested.id, decision: "published" }, now);
  assert.equal((await forumView(s, b, "engineering")).replies.length, 2);
  const report = await executeWorkspace(
    s,
    a,
    { action: "report", threadId: t.id, targetId: reply.id, body: "Synthetic moderation report." },
    now,
  );
  assert.equal((await forumView(s, b, "engineering")).replies.length, 2);
  await executeWorkspace(s, mod, { action: "moderate", id: reply.id, decision: "hidden" }, now);
  assert.equal((await forumView(s, a, "engineering")).replies.length, 0);
  await assert.rejects(
    executeWorkspace(
      s,
      b,
      { action: "reply", threadId: t.id, parentId: nested.id, body: "Synthetic unreachable response." },
      now + 30000,
    ),
    reject(404),
  );
  await assert.rejects(
    executeWorkspace(
      s,
      b,
      { action: "report", threadId: t.id, targetId: nested.id, body: "Report on hidden ancestor." },
      now + 60000,
    ),
    reject(404),
  );
  await executeWorkspace(s, mod, { action: "moderate", id: report.id, decision: "resolved" }, now);
  await assert.rejects(reviewQueue(s, a), reject(403));
});
test("inquiries restrict owner records and reviewer scope; body cannot set owner or status", async () => {
  const s = fixture();
  const body = {
    action: "inquiry",
    pathway: "research",
    title: "Synthetic inquiry",
    body: "Testing private inquiry isolation.",
    consent: true,
  };
  await assert.rejects(executeWorkspace(s, a, { ...body, owner: b.id }, now), reject(400));
  await assert.rejects(executeWorkspace(s, a, { ...body, consent: false }, now), reject(400));
  const r = await executeWorkspace(s, a, body, now);
  assert.equal((await ownerInquiries(s, a)).length, 1);
  assert.deepEqual(await ownerInquiries(s, b), []);
  assert.deepEqual((await reviewQueue(s, mod)).inquiries, []);
  await assert.rejects(
    executeWorkspace(s, mod, { action: "inquiry-review", id: r.id, decision: "reviewing" }, now),
    reject(403),
  );
  await executeWorkspace(s, admin, { action: "inquiry-review", id: r.id, decision: "reviewing" }, now);
  await executeWorkspace(s, admin, { action: "inquiry-review", id: r.id, decision: "closed" }, now);
  assert.equal((await ownerInquiries(s, a))[0].status, "closed");
});
test("discussion edits return to moderation; restrictions and appeals are independently enforced", async () => {
  const s = fixture();
  const r = await executeWorkspace(
    s,
    a,
    { action: "thread", topic: "engineering", title: "Test thread", body: "Synthetic discussion body." },
    now,
  );
  await executeWorkspace(s, mod, { action: "moderate", id: r.id, decision: "published" }, now);
  await assert.rejects(
    executeWorkspace(
      s,
      b,
      { action: "edit-discussion", id: r.id, body: "Unauthorized alteration." },
      now,
    ),
    reject(404),
  );
  await executeWorkspace(
    s,
    a,
    {
      action: "edit-discussion",
      id: r.id,
      title: "Revised title",
      body: "Synthetic edited discussion.",
    },
    now,
  );
  assert.equal((await forumView(s, b, "engineering")).threads.length, 0);
  assert.equal((await participation(s, a))[0].status, "pending");
  assert.deepEqual(await participation(s, b), []);
  await executeWorkspace(s, mod, { action: "moderate", id: r.id, decision: "rejected" }, now);
  await executeWorkspace(
    s,
    { ...a, labels: ["ej-restricted"] },
    { action: "appeal", id: r.id, body: "Synthetic independent appeal." },
    now,
  );
  await assert.rejects(
    executeWorkspace(
      s,
      { ...a, labels: ["ej-restricted"] },
      {
        action: "thread",
        topic: "engineering",
        title: "Another thread",
        body: "Restricted submission.",
      },
      now,
    ),
    reject(403),
  );
  await executeWorkspace(s, mod, { action: "moderate", id: r.id, decision: "published" }, now);
  assert.equal((await forumView(s, b, "engineering")).threads.length, 1);
  await assert.rejects(workspaceAudit(s, mod), reject(403));
  const events = await workspaceAudit(s, admin);
  assert.equal(events.length, 4);
  assert.ok(events.every((e) => !("body" in e)));
});
test("inquiry correspondence is owner/admin only and lifecycle locks closed records", async () => {
  const s = fixture();
  const r = await executeWorkspace(
    s,
    a,
    {
      action: "inquiry",
      pathway: "research",
      title: "Synthetic inquiry",
      body: "Confidentiality-safe synthetic test.",
      consent: true,
    },
    now,
  );
  await assert.rejects(
    executeWorkspace(s, a, { action: "correspond", id: r.id, body: "Not yet reviewing." }, now),
    reject(409),
  );
  await executeWorkspace(s, admin, { action: "inquiry-review", id: r.id, decision: "reviewing" }, now);
  await executeWorkspace(
    s,
    admin,
    { action: "inquiry-review", id: r.id, decision: "discussion-requested" },
    now,
  );
  await executeWorkspace(
    s,
    a,
    { action: "correspond", id: r.id, body: "Synthetic member response." },
    now,
  );
  await executeWorkspace(
    s,
    admin,
    { action: "correspond", id: r.id, body: "Synthetic admin response." },
    now,
  );
  await assert.rejects(inquiryConversation(s, b, r.id), reject(404));
  await assert.rejects(inquiryConversation(s, mod, r.id), reject(404));
  assert.equal((await inquiryConversation(s, a, r.id)).length, 2);
  await executeWorkspace(s, admin, { action: "inquiry-review", id: r.id, decision: "accepted" }, now);
  await executeWorkspace(s, admin, { action: "inquiry-review", id: r.id, decision: "closed" }, now);
  await assert.rejects(
    executeWorkspace(s, a, { action: "correspond", id: r.id, body: "Closed message test." }, now),
    reject(409),
  );
  assert.ok((await workspaceAudit(s, admin)).some((e) => e.operation === "correspond"));
});

test("concurrent moderator decisions reject stale expected row and create only one audit entry", async () => {
  const s = fixture();
  const t = await executeWorkspace(
    s,
    a,
    {
      action: "thread",
      topic: "engineering",
      title: "Synthetic race",
      body: "Synthetic moderation target.",
    },
    now,
  );
  const concurrent = await Promise.allSettled([
    executeWorkspace(s, mod, { action: "moderate", id: t.id, decision: "published" }, now),
    executeWorkspace(s, admin, { action: "moderate", id: t.id, decision: "rejected" }, now),
  ]);
  assert.equal(concurrent.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal((await workspaceAudit(s, admin)).filter((x) => x.resourceId === t.id).length, 1);
});

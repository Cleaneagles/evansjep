import { z } from "zod";
import { forumTopics } from "./forum.ts";
import { pathways } from "./collaboration.ts";
const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/);
const title = z.string().trim().min(5).max(160);
const body = z.string().trim().min(10).max(2400);
const topic = z.string().refine((t) => forumTopics.some((x) => x.id === t));
const pathway = z.string().refine((t) => pathways.some((x) => x.id === t));
export const workspaceAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("thread"), topic, title, body }).strict(),
  z.object({ action: z.literal("reply"), threadId: id, parentId: id.optional(), body }).strict(),
  z.object({ action: z.literal("report"), threadId: id, targetId: id, body }).strict(),
  z.object({ action: z.literal("edit-discussion"), id, title: title.optional(), body }).strict(),
  z.object({ action: z.literal("appeal"), id, body }).strict(),
  z.object({ action: z.literal("correspond"), id, body }).strict(),
  z
    .object({
      action: z.literal("moderate"),
      id,
      decision: z.enum(["published", "rejected", "hidden", "resolved"]),
    })
    .strict(),
  z.object({ action: z.literal("inquiry"), pathway, title, body, consent: z.literal(true) }).strict(),
  z
    .object({
      action: z.literal("inquiry-review"),
      id,
      decision: z.enum(["reviewing", "discussion-requested", "accepted", "declined", "closed"]),
    })
    .strict(),
]);
export type Action = z.infer<typeof workspaceAction>;
export type Actor = { id: string; verified: boolean; labels: readonly string[] };
export type ForumRecord = {
  id: string;
  kind: "thread" | "reply" | "report";
  owner: string;
  topic: string;
  threadId: string;
  parentId: string;
  title: string;
  body: string;
  status: "pending" | "published" | "rejected" | "hidden" | "resolved";
  reviewer: string;
  reviewedAt: string;
};
export type Inquiry = {
  id: string;
  owner: string;
  pathway: string;
  title: string;
  body: string;
  status: "submitted" | "reviewing" | "discussion-requested" | "accepted" | "declined" | "closed";
  reviewer: string;
  reviewedAt: string;
};
export type WorkspaceAudit = {
  id: string;
  actor: string;
  operation: string;
  resourceId: string;
  resourceKind: RecordKind | "entitlement";
  at: string;
  outcome: "success";
};
export type Correspondence = {
  id: string;
  inquiryId: string;
  owner: string;
  direction: "member" | "reviewer";
  body: string;
  at: string;
};
export const inquiryTransitions: Readonly<Record<Inquiry["status"], readonly Inquiry["status"][]>> = {
  submitted: ["reviewing"],
  reviewing: ["discussion-requested", "accepted", "declined", "closed"],
  "discussion-requested": ["accepted", "declined", "closed"],
  accepted: ["closed"],
  declined: ["closed"],
  closed: [],
};
export type RecordKind = "forum" | "inquiry";
export type RecordShape = ForumRecord | Inquiry;
export type Filters = Readonly<Record<string, string>>;
export interface WorkspaceStore {
  list<K extends RecordKind>(
    kind: K,
    filters: Filters,
  ): Promise<(K extends "forum" ? ForumRecord : Inquiry)[]>;
  get<K extends RecordKind>(
    kind: K,
    id: string,
  ): Promise<(K extends "forum" ? ForumRecord : Inquiry) | null>;
  insert<K extends RecordKind>(
    kind: K,
    record: K extends "forum" ? ForumRecord : Inquiry,
    forumGuards?: readonly ForumRecord[],
  ): Promise<void>;
  update<K extends RecordKind>(
    kind: K,
    id: string,
    record: Partial<K extends "forum" ? ForumRecord : Inquiry>,
    expected: K extends "forum" ? ForumRecord : Inquiry,
    audit: WorkspaceAudit,
    forumGuards?: readonly ForumRecord[],
  ): Promise<void>;
  correspondence(inquiryId: string): Promise<Correspondence[]>;
  appendCorrespondence(record: Correspondence, expected: Inquiry, audit: WorkspaceAudit): Promise<void>;
  audit(): Promise<WorkspaceAudit[]>;
  claim(actor: string, action: string, slot: number): Promise<boolean>;
  newId(): string;
}
export class WorkspaceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
export const canModerate = (a: Actor) =>
  a.verified && (a.labels.includes("ej-moderator") || a.labels.includes("ej-admin"));
export const canReviewInquiries = (a: Actor) => a.verified && a.labels.includes("ej-admin");
function member(a: Actor) {
  if (!a.verified || !id.safeParse(a.id).success)
    throw new WorkspaceError(403, "Verified membership required.");
}
function requireFound<T>(record: T | null): T {
  if (!record) throw new WorkspaceError(404, "Record unavailable.");
  return record;
}
function visibleForum(r: ForumRecord) {
  return {
    id: r.id,
    kind: r.kind,
    topic: r.topic,
    threadId: r.threadId,
    parentId: r.parentId,
    title: r.title,
    body: r.body,
  };
}
export async function forumView(store: WorkspaceStore, a: Actor, category: string) {
  member(a);
  if (!topic.safeParse(category).success) throw new WorkspaceError(400, "Invalid category.");
  // One published projection avoids separately fetching a stale thread set and replies.
  const published = (await store.list("forum", { topic: category, status: "published" })).filter(
    (r) => r.topic === category && r.status === "published",
  );
  const threads = published.filter((r) => r.kind === "thread");
  const records = published.filter((r) => r.kind === "reply");
  const parents = new Map(records.map((r) => [r.id, r]));
  const threadIds = new Set(threads.map((t) => t.id));
  const reachable = (r: ForumRecord) => {
    if (!threadIds.has(r.threadId)) return false;
    let parent = r.parentId;
    const seen = new Set([r.id]);
    while (parent) {
      if (seen.has(parent) || seen.size >= 13) return false;
      seen.add(parent);
      const p = parents.get(parent);
      if (!p || p.threadId !== r.threadId) return false;
      parent = p.parentId;
    }
    return true;
  };
  return { threads: threads.map(visibleForum), replies: records.filter(reachable).map(visibleForum) };
}
export async function ownerInquiries(store: WorkspaceStore, a: Actor) {
  member(a);
  return (await store.list("inquiry", { owner: a.id }))
    .filter((r) => r.owner === a.id)
    .map(({ id, pathway, title, body, status }) => ({ id, pathway, title, body, status }));
}
export async function reviewQueue(store: WorkspaceStore, a: Actor) {
  member(a);
  if (!canModerate(a) && !canReviewInquiries(a))
    throw new WorkspaceError(403, "Review authority required.");
  const held = canModerate(a)
    ? [
        ...(await store.list("forum", { status: "hidden" })),
        ...(await store.list("forum", { status: "rejected" })),
      ]
    : [];
  const pending = canModerate(a) ? await store.list("forum", { status: "pending" }) : [];
  const published = canModerate(a) ? await store.list("forum", { status: "published" }) : [];
  const inquiries = canReviewInquiries(a) ? await store.list("inquiry", {}) : [];
  return {
    forum: [...pending, ...published, ...held].filter((r) =>
      ["pending", "published", "hidden", "rejected"].includes(r.status),
    ),
    inquiries,
  };
}
export async function participation(store: WorkspaceStore, a: Actor) {
  member(a);
  return (await store.list("forum", { owner: a.id }))
    .filter((r) => r.owner === a.id && r.kind !== "report")
    .map(({ id, kind, topic, threadId, title, body, status }) => ({
      id,
      kind,
      topic,
      threadId,
      title,
      body,
      status,
    }));
}
export async function inquiryConversation(store: WorkspaceStore, a: Actor, inquiryId: string) {
  member(a);
  if (!id.safeParse(inquiryId).success) throw new WorkspaceError(400, "Invalid inquiry.");
  const r = requireFound(await store.get("inquiry", inquiryId));
  if (r.owner !== a.id && !canReviewInquiries(a)) throw new WorkspaceError(404, "Record unavailable.");
  return (await store.correspondence(inquiryId))
    .filter((x) => x.inquiryId === inquiryId && x.owner === r.owner)
    .map(({ id, direction, body, at }) => ({ id, direction, body, at }));
}
export async function workspaceAudit(store: WorkspaceStore, a: Actor) {
  member(a);
  if (!canReviewInquiries(a)) throw new WorkspaceError(403, "Administrative authority required.");
  return store.audit();
}
// All ancestors must be published, in the same thread and topic, and acyclic.
// Return exact snapshots to the store so the mutation can conflict with a concurrent hide.
async function publishedLineage(
  store: WorkspaceStore,
  threadId: string,
  parentId: string,
  status: number,
) {
  const unavailable = () => new WorkspaceError(status, "Parent discussion is unavailable.");
  const thread = await store.get("forum", threadId);
  if (!thread || thread.id !== threadId || thread.kind !== "thread" || thread.status !== "published")
    throw unavailable();
  const guards = [thread];
  let cursor = parentId;
  const seen = new Set([threadId]);
  while (cursor) {
    if (seen.has(cursor) || guards.length >= 12) throw unavailable();
    seen.add(cursor);
    const parent = await store.get("forum", cursor);
    if (
      !parent ||
      parent.id !== cursor ||
      parent.kind !== "reply" ||
      parent.threadId !== threadId ||
      parent.topic !== thread.topic ||
      parent.status !== "published"
    )
      throw unavailable();
    guards.push(parent);
    cursor = parent.parentId;
  }
  return guards;
}
export async function executeWorkspace(
  store: WorkspaceStore,
  a: Actor,
  input: unknown,
  now = Date.now(),
) {
  member(a);
  const parsed = workspaceAction.safeParse(input);
  if (!parsed.success) throw new WorkspaceError(400, "Invalid action.");
  const command = parsed.data;
  if (
    a.labels.includes("ej-restricted") &&
    ["thread", "reply", "report", "edit-discussion"].includes(command.action)
  )
    throw new WorkspaceError(
      403,
      "Account participation is restricted. Use the appeal process for eligible decisions.",
    );
  async function rate(seconds: number) {
    if (!(await store.claim(a.id, command.action, Math.floor(now / (seconds * 1000)))))
      throw new WorkspaceError(429, "Please wait before submitting again.");
  }
  const recordId = store.newId();
  const audit = (resourceKind: RecordKind, resourceId: string): WorkspaceAudit => ({
    id: recordId,
    actor: a.id,
    operation: command.action,
    resourceKind,
    resourceId,
    at: new Date(now).toISOString(),
    outcome: "success",
  });
  if (command.action === "thread") {
    await rate(60);
    await store.insert("forum", {
      id: recordId,
      kind: "thread",
      owner: a.id,
      topic: command.topic,
      threadId: "",
      parentId: "",
      title: command.title,
      body: command.body,
      status: "pending",
      reviewer: "",
      reviewedAt: "",
    });
  } else if (command.action === "reply" || command.action === "report") {
    const parentId = command.action === "reply" ? (command.parentId ?? "") : command.targetId;
    if (command.action === "reply" && parentId === command.threadId)
      throw new WorkspaceError(400, "Use the thread reply option.");
    const guards = await publishedLineage(
      store,
      command.threadId,
      parentId === command.threadId ? "" : parentId,
      404,
    );
    const thread = guards[0];
    await rate(command.action === "report" ? 60 : 15);
    await store.insert(
      "forum",
      {
        id: recordId,
        kind: command.action,
        owner: a.id,
        topic: thread.topic,
        threadId: thread.id,
        parentId,
        title: "",
        body: command.body,
        status: "pending",
        reviewer: "",
        reviewedAt: "",
      },
      guards,
    );
  } else if (command.action === "edit-discussion") {
    const record = requireFound(await store.get("forum", command.id));
    if (record.owner !== a.id || record.kind === "report")
      throw new WorkspaceError(404, "Record unavailable.");
    if (!["pending", "published", "rejected"].includes(record.status))
      throw new WorkspaceError(409, "This discussion cannot be edited.");
    if (command.title !== undefined && record.kind !== "thread")
      throw new WorkspaceError(400, "Replies do not have a title.");
    await rate(30);
    await store.update(
      "forum",
      record.id,
      {
        body: command.body,
        ...(command.title ? { title: command.title } : {}),
        status: "pending",
        reviewer: "",
        reviewedAt: "",
      },
      record,
      audit("forum", record.id),
    );
    return { id: record.id };
  } else if (command.action === "appeal") {
    const record = requireFound(await store.get("forum", command.id));
    if (
      record.owner !== a.id ||
      record.kind === "report" ||
      !["hidden", "rejected"].includes(record.status)
    )
      throw new WorkspaceError(404, "Record unavailable.");
    await rate(300);
    await store.insert("forum", {
      id: recordId,
      kind: "report",
      owner: a.id,
      topic: record.topic,
      threadId: record.kind === "thread" ? record.id : record.threadId,
      parentId: record.id,
      title: "Moderation appeal",
      body: command.body,
      status: "pending",
      reviewer: "",
      reviewedAt: "",
    });
  } else if (command.action === "correspond") {
    const record = requireFound(await store.get("inquiry", command.id));
    if (record.owner !== a.id && !canReviewInquiries(a))
      throw new WorkspaceError(404, "Record unavailable.");
    if (!["reviewing", "discussion-requested", "accepted"].includes(record.status))
      throw new WorkspaceError(409, "Correspondence is unavailable in this state.");
    await rate(30);
    await store.appendCorrespondence(
      {
        id: recordId,
        inquiryId: record.id,
        owner: record.owner,
        direction: record.owner === a.id ? "member" : "reviewer",
        body: command.body,
        at: new Date(now).toISOString(),
      },
      record,
      audit("inquiry", record.id),
    );
    return { id: record.id };
  } else if (command.action === "moderate") {
    if (!canModerate(a)) throw new WorkspaceError(403, "Moderator authority required.");
    const record = requireFound(await store.get("forum", command.id));
    if (record.owner === a.id) throw new WorkspaceError(403, "Independent review required.");
    const allowed =
      record.kind === "report"
        ? record.status === "pending" && command.decision === "resolved"
        : record.status === "pending"
          ? ["published", "rejected"].includes(command.decision)
          : record.status === "published"
            ? command.decision === "hidden"
            : ["hidden", "rejected"].includes(record.status) && command.decision === "published";
    if (!allowed) throw new WorkspaceError(409, "Invalid moderation transition.");
    const guards =
      record.kind === "reply" && command.decision === "published"
        ? await publishedLineage(store, record.threadId, record.parentId, 409)
        : [];
    if (guards.length && guards[0].topic !== record.topic)
      throw new WorkspaceError(409, "Parent discussion is unavailable.");
    await store.update(
      "forum",
      record.id,
      {
        status: command.decision,
        reviewer: a.id,
        reviewedAt: new Date(now).toISOString(),
      },
      record,
      audit("forum", record.id),
      guards,
    );
    return { id: record.id };
  } else if (command.action === "inquiry") {
    await rate(120);
    await store.insert("inquiry", {
      id: recordId,
      owner: a.id,
      pathway: command.pathway,
      title: command.title,
      body: command.body,
      status: "submitted",
      reviewer: "",
      reviewedAt: "",
    });
  } else {
    if (!canReviewInquiries(a)) throw new WorkspaceError(403, "Administrative authority required.");
    const record = requireFound(await store.get("inquiry", command.id));
    if (record.owner === a.id) throw new WorkspaceError(403, "Independent review required.");
    if (!inquiryTransitions[record.status].includes(command.decision))
      throw new WorkspaceError(409, "Invalid inquiry transition.");
    await store.update(
      "inquiry",
      record.id,
      {
        status: command.decision,
        reviewer: a.id,
        reviewedAt: new Date(now).toISOString(),
      },
      record,
      audit("inquiry", record.id),
    );
    return { id: record.id };
  }
  return { id: recordId };
}

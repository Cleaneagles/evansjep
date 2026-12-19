import { z } from "zod";
import { type Actor, WorkspaceError } from "./workspace.ts";

export const contentKinds = [
  "essay",
  "technical-article",
  "engineering-lesson",
  "research",
  "book",
  "edition",
  "biblical-study",
  "scripture-reference",
  "character-study",
  "annual-declaration",
  "learning-pathway",
  "collection",
  "quotation",
  "media-record",
] as const;
export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80);
const text = (max: number) => z.string().trim().min(1).max(max);
const url = z
  .url()
  .refine((v) => new URL(v).protocol === "https:" && !new URL(v).username && !new URL(v).password);
export const editorialDocument = z
  .object({
    kind: z.enum(contentKinds),
    title: text(160),
    summary: text(400),
    author: text(100),
    attribution: z.enum(["editorial", "founder", "external"]),
    body: text(18000),
    references: z.array(z.object({ title: text(180), url }).strict()).max(20),
    related: z.array(slugSchema).max(20),
    topics: z.array(text(48)).max(12),
    scripture: z.array(text(100)).max(20),
    classification: z.enum([
      "instructional",
      "research",
      "scripture",
      "interpretation",
      "application",
      "reflection",
    ]),
  })
  .strict()
  .superRefine((d, ctx) => {
    if (
      new Set(d.references.map((r) => r.title + "|" + r.url)).size !== d.references.length ||
      new Set(d.related).size !== d.related.length
    )
      ctx.addIssue({ code: "custom", message: "Duplicate reference or related record." });
    if (/\bevans\s+jep\b/i.test(d.author) && d.attribution !== "founder")
      ctx.addIssue({ code: "custom", message: "Founder attribution must be explicitly classified." });
    if (
      ["biblical-study", "scripture-reference", "character-study", "annual-declaration"].includes(
        d.kind,
      ) &&
      !d.scripture.length
    )
      ctx.addIssue({ code: "custom", message: "Scripture reference required." });
  });
export type EditorialDocument = z.infer<typeof editorialDocument>;
export const editorialRevision = z
  .object({
    slug: slugSchema,
    revision: z.number().int().positive(),
    status: z.enum(["draft", "review", "approved", "published", "archived"]),
    document: editorialDocument,
    owner: text(36),
    lastEditor: text(36),
    actor: text(36),
    operation: text(24),
    at: z.iso.datetime(),
    approvalRef: z.string().max(180),
    publishAt: z.union([z.literal(""), z.iso.datetime()]),
  })
  .strict();
export type EditorialRevision = z.infer<typeof editorialRevision>;
export type EditorialStatus = EditorialRevision["status"];
const target = { slug: slugSchema, revision: z.number().int().positive() };
export const editorialAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), slug: slugSchema, document: editorialDocument }).strict(),
  z.object({ action: z.literal("edit"), ...target, document: editorialDocument }).strict(),
  z.object({ action: z.literal("submit"), ...target }).strict(),
  z.object({ action: z.literal("return"), ...target }).strict(),
  z
    .object({ action: z.literal("approve"), ...target, evidence: text(180), reviewed: z.literal(true) })
    .strict(),
  z.object({ action: z.literal("publish"), ...target, publishAt: z.iso.datetime().optional() }).strict(),
  z.object({ action: z.literal("archive"), ...target }).strict(),
  z.object({ action: z.literal("revise"), ...target }).strict(),
]);
export interface EditorialStore {
  latest(slug: string): Promise<EditorialRevision | null>;
  list(): Promise<EditorialRevision[]>;
  history(slug: string): Promise<EditorialRevision[]>;
  append(value: EditorialRevision): Promise<boolean>;
}
export const canEdit = (a: Actor) =>
  a.verified && (a.labels.includes("ej-editor") || a.labels.includes("ej-admin"));
export const canApprove = (a: Actor) => a.verified && a.labels.includes("ej-admin");
function demand(a: Actor) {
  if (!canEdit(a)) throw new WorkspaceError(403, "Editorial authority required.");
}
function own(a: Actor, r: EditorialRevision) {
  return r.owner === a.id || canApprove(a);
}
function transition(ok: boolean) {
  if (!ok) throw new WorkspaceError(409, "Editorial transition unavailable. Refresh the record.");
}
export async function editorialList(store: EditorialStore, a: Actor) {
  demand(a);
  return (await store.list()).filter((r) => own(a, r));
}
export async function editorialHistory(store: EditorialStore, a: Actor, slug: string) {
  demand(a);
  const r = await store.latest(slug);
  if (!r || !own(a, r)) throw new WorkspaceError(404, "Record unavailable.");
  return (await store.history(slug)).filter((v) => v.slug === slug && v.owner === r.owner);
}
export async function mutateEditorial(
  store: EditorialStore,
  a: Actor,
  input: unknown,
  now = new Date(),
) {
  demand(a);
  const parsed = editorialAction.safeParse(input);
  if (!parsed.success)
    throw new WorkspaceError(
      400,
      "Invalid editorial request. Check all required fields and references.",
    );
  const c = parsed.data;
  const prior = await store.latest(c.slug);
  const at = now.toISOString();
  let next: EditorialRevision;
  if (c.action === "create") {
    transition(!prior);
    next = {
      slug: c.slug,
      revision: 1,
      status: "draft",
      document: c.document,
      owner: a.id,
      lastEditor: a.id,
      actor: a.id,
      operation: c.action,
      at,
      approvalRef: "",
      publishAt: "",
    };
  } else {
    if (!prior || !own(a, prior)) throw new WorkspaceError(404, "Record unavailable.");
    transition(prior.revision === c.revision);
    next = { ...prior, revision: prior.revision + 1, actor: a.id, operation: c.action, at };
    switch (c.action) {
      case "edit":
        transition(prior.status === "draft");
        next = { ...next, document: c.document, lastEditor: a.id, approvalRef: "", publishAt: "" };
        break;
      case "submit":
        transition(prior.status === "draft");
        next.status = "review";
        break;
      case "return":
        if (!canApprove(a)) throw new WorkspaceError(403, "Review authority required.");
        transition(prior.status === "review");
        next.status = "draft";
        break;
      case "approve":
        if (!canApprove(a) || prior.owner === a.id || prior.lastEditor === a.id)
          throw new WorkspaceError(403, "Independent editorial approval required.");
        transition(prior.status === "review");
        next = { ...next, status: "approved", approvalRef: c.evidence };
        break;
      case "publish":
        if (!canApprove(a)) throw new WorkspaceError(403, "Publication authority required.");
        transition(prior.status === "approved" && Boolean(prior.approvalRef));
        next = { ...next, status: "published", publishAt: c.publishAt ?? at };
        break;
      case "archive":
        if (!canApprove(a)) throw new WorkspaceError(403, "Archival authority required.");
        transition(["published", "approved"].includes(prior.status));
        next = { ...next, status: "archived", publishAt: "" };
        break;
      case "revise":
        transition(["published", "approved", "archived"].includes(prior.status));
        // Revisions withdraw the current version from public projection until approved again.
        next = { ...next, status: "draft", lastEditor: a.id, approvalRef: "", publishAt: "" };
        break;
    }
  }
  if (!(await store.append(next)))
    throw new WorkspaceError(409, "Another revision won. Refresh before continuing.");
  return next;
}
// This projection is the only content intended for the public reading surface. Never return audit fields.
export function publicEditorial(records: readonly EditorialRevision[], now = new Date()) {
  const latest = new Map<string, EditorialRevision>();
  for (const r of records) if ((latest.get(r.slug)?.revision ?? 0) < r.revision) latest.set(r.slug, r);
  const visible = [...latest.values()].filter(
    (r) =>
      r.status === "published" &&
      r.approvalRef &&
      r.publishAt &&
      Date.parse(r.publishAt) <= now.getTime(),
  );
  const slugs = new Set(visible.map((r) => r.slug));
  return visible
    .map(({ slug, document, publishAt }) => ({
      slug,
      ...document,
      publishAt,
      related: document.related.filter((id) => id !== slug && slugs.has(id)),
    }))
    .sort((a, b) => b.publishAt.localeCompare(a.publishAt));
}

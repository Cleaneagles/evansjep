import { z } from "zod";
import { type Actor, WorkspaceError } from "./workspace.ts";
const id = z.string().regex(/^[a-zA-Z0-9:._-]{1,121}$/);
const token = z.string().uuid().nullable();
const progress = z.number().int().min(0).max(100);
const itemInput = z.object({ id, progress }).strict();
export const libraryPreferences = z
  .object({ textSize: z.enum(["standard", "large"]), readingMode: z.enum(["system", "light", "dark"]) })
  .strict();
export const libraryItem = z
  .object({
    id,
    title: z.string().min(1).max(180),
    href: z
      .string()
      .regex(
        /^\/(books|engineering|thinking|research|journal|work|ventures|divine-architecture|community)(\/[a-zA-Z0-9-]+)*(#[a-zA-Z0-9._-]+)?$/,
      ),
    kind: z.enum(["publication", "engineering", "scripture", "discussion"]),
    progress,
    savedAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict();
export type LibraryItem = z.infer<typeof libraryItem>;
export type Resource = Pick<LibraryItem, "id" | "title" | "href" | "kind">;
export const librarySnapshot = z
  .object({
    owner: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/),
    version: token,
    items: z.array(libraryItem).max(250),
    preferences: libraryPreferences,
    closureRequestedAt: z.iso.datetime().nullable(),
  })
  .strict();
export type LibrarySnapshot = z.infer<typeof librarySnapshot>;
export const libraryAction = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("import"),
      expected: token,
      consent: z.literal(true),
      items: z.array(itemInput).max(250),
    })
    .strict(),
  z.object({ action: z.literal("save"), expected: token, id, progress }).strict(),
  z.object({ action: z.literal("progress"), expected: token, id, progress }).strict(),
  z.object({ action: z.literal("remove"), expected: token, id }).strict(),
  z
    .object({ action: z.literal("preferences"), expected: token, preferences: libraryPreferences })
    .strict(),
  z
    .object({ action: z.literal("erase"), expected: token, confirm: z.literal("ERASE LIBRARY") })
    .strict(),
  z
    .object({
      action: z.literal("closure"),
      expected: token,
      confirm: z.literal("REQUEST ACCOUNT CLOSURE"),
    })
    .strict(),
  z.object({ action: z.literal("cancel-closure"), expected: token }).strict(),
]);
export interface LibraryStore {
  get(owner: string): Promise<LibrarySnapshot | null>;
  commit(owner: string, expected: string | null, next: LibrarySnapshot | null): Promise<boolean>;
  newVersion(): string;
}
export const defaults = { textSize: "standard", readingMode: "system" } as const;
function member(a: Actor) {
  if (!a.verified || !librarySnapshot.shape.owner.safeParse(a.id).success)
    throw new WorkspaceError(403, "Verified member required.");
}
export async function ownedLibrary(store: LibraryStore, a: Actor): Promise<LibrarySnapshot> {
  member(a);
  const record = await store.get(a.id);
  if (record && record.owner !== a.id) throw new WorkspaceError(503, "Library integrity failure.");
  return (
    record ?? { owner: a.id, version: null, items: [], preferences: defaults, closureRequestedAt: null }
  );
}
export async function mutateLibrary(
  store: LibraryStore,
  a: Actor,
  input: unknown,
  resolve: (id: string) => Promise<Resource | null>,
  now = new Date(),
) {
  const current = await ownedLibrary(store, a);
  const parsed = libraryAction.safeParse(input);
  if (!parsed.success) throw new WorkspaceError(400, "Invalid library request.");
  const c = parsed.data;
  if (c.expected !== current.version)
    throw new WorkspaceError(409, "Library changed. Refresh before retrying.");
  const time = now.toISOString();
  let next: LibrarySnapshot = {
    ...current,
    items: current.items.map((x) => ({ ...x })),
    version: store.newVersion(),
  };
  const save = async (id: string, progress: number, merge: boolean) => {
    const found = next.items.find((r) => r.id === id);
    const resource = await resolve(id);
    if (!resource || resource.id !== id) {
      if (merge) return;
      throw new WorkspaceError(404, "Resource unavailable.");
    }
    if (found) {
      found.progress = merge ? Math.max(found.progress, progress) : progress;
      found.updatedAt = time;
      return;
    }
    if (next.items.length >= 250) throw new WorkspaceError(409, "Library is full (250 resources).");
    next.items.push({ ...resource, progress, savedAt: time, updatedAt: time });
  };
  switch (c.action) {
    case "import": {
      const merged = new Map<string, number>();
      for (const item of c.items) merged.set(item.id, Math.max(merged.get(item.id) ?? 0, item.progress));
      for (const [id, p] of merged) await save(id, p, true);
      break;
    }
    case "save":
      await save(c.id, c.progress, false);
      break;
    case "progress": {
      const found = next.items.find((x) => x.id === c.id);
      if (!found) throw new WorkspaceError(404, "Resource unavailable.");
      found.progress = c.progress;
      found.updatedAt = time;
      break;
    }
    case "remove":
      next.items = next.items.filter((x) => x.id !== c.id);
      break;
    case "preferences":
      next.preferences = c.preferences;
      break;
    case "erase":
      if (current.closureRequestedAt)
        throw new WorkspaceError(409, "Cancel the closure request before erasing the library.");
      if (!(await store.commit(a.id, current.version, null)))
        throw new WorkspaceError(409, "Library changed. Refresh before retrying.");
      return { owner: a.id, version: null, items: [], preferences: defaults, closureRequestedAt: null };
    case "closure":
      next.closureRequestedAt = current.closureRequestedAt ?? time;
      break;
    case "cancel-closure":
      next.closureRequestedAt = null;
      break;
  }
  next = librarySnapshot.parse(next);
  if (!(await store.commit(a.id, current.version, next)))
    throw new WorkspaceError(409, "Library changed. Refresh before retrying.");
  return next;
}
// Never include inaccessible or withdrawn resources (e.g. hidden discussions) in account output.
export async function visibleLibrary(
  snapshot: LibrarySnapshot,
  resolve: (id: string) => Promise<Resource | null>,
) {
  const items: LibraryItem[] = [];
  for (const item of snapshot.items) {
    const r = await resolve(item.id);
    if (r) items.push({ ...item, ...r });
  }
  return { ...snapshot, items, unavailableCount: snapshot.items.length - items.length };
}

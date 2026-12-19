import "server-only";
import { lessons } from "../engineering-lessons";
import { readingRecords } from "../divine-architecture/reading";
import { publications } from "../publications";
import { books } from "../books";
import type { Resource } from "../member-library";
import { appwriteWorkspace } from "./workspace-store";
import { workspaceAvailable } from "./server";
import type { Actor } from "../workspace";
export function resourceResolver(_actor: Actor) {
  const records: Resource[] = [
    ...lessons.map((l) => ({
      id: "engineering:" + l.id,
      title: l.title,
      href: "/engineering/" + l.id,
      kind: "engineering" as const,
    })),
    ...readingRecords
      .filter((r) => r.kind === "Subject")
      .map((r) => ({
        id: "scripture:" + r.id,
        title: r.title,
        href: r.href,
        kind: "scripture" as const,
      })),
    ...books().map((b) => ({
      id: "publication:" + b.slug,
      title: b.title,
      href: "/books/" + b.slug,
      kind: "publication" as const,
    })),
    ...publications
      .filter((p) => p.collection === "thinking")
      .map((p) => ({
        id: "publication:thinking:" + p.slug,
        title: p.title,
        href: "/thinking/" + p.slug,
        kind: "publication" as const,
      })),
  ];
  return async (id: string): Promise<Resource | null> => {
    const base = records.find((r) => r.id === id);
    if (base) return base;
    if (!id.startsWith("discussion:") || !workspaceAvailable()) return null;
    const threadId = id.slice("discussion:".length);
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(threadId)) return null;
    const store = appwriteWorkspace(),
      record = await store.get("forum", threadId);
    if (record?.kind !== "thread" || record.status !== "published") return null;
    return {
      id,
      title: record.title,
      href: `/community/${record.topic}#thread-${record.id}`,
      kind: "discussion",
    };
  };
}

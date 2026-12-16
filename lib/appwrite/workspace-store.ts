import "server-only";
import { createHash } from "node:crypto";
import { APPWRITE } from "./config";
import { ID, Query, workspaceClient } from "./server";
import type { ForumRecord, Inquiry, RecordKind, WorkspaceStore, Filters } from "../workspace";
const tables = { forum: "forum_records", inquiry: "collaboration_inquiries" } as const;
type Row<K extends RecordKind> = K extends "forum" ? ForumRecord : Inquiry;
function code(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error ? error.code : null;
}
export function appwriteWorkspace(): WorkspaceStore {
  const sdk = workspaceClient(),
    databaseId = APPWRITE.databaseId;
  const project = <K extends RecordKind>(kind: K, row: Record<string, unknown>): Row<K> => {
    const keys =
      kind === "forum"
        ? [
            "kind",
            "owner",
            "topic",
            "threadId",
            "parentId",
            "title",
            "body",
            "status",
            "reviewer",
            "reviewedAt",
          ]
        : ["owner", "pathway", "title", "body", "status", "reviewer", "reviewedAt"];
    return { id: row.$id, ...Object.fromEntries(keys.map((k) => [k, row[k]])) } as Row<K>;
  };
  return {
    newId: () => ID.unique(),
    async list<K extends RecordKind>(kind: K, filters: Filters) {
      const result = await sdk.listRows({
        databaseId,
        tableId: tables[kind],
        ttl: 0,
        queries: [
          ...Object.entries(filters).map(([key, value]) => Query.equal(key, value)),
          Query.orderDesc("$createdAt"),
          Query.limit(100),
        ],
      });
      return result.rows.map((row) => project(kind, row));
    },
    async get<K extends RecordKind>(kind: K, id: string) {
      try {
        return project(kind, await sdk.getRow({ databaseId, tableId: tables[kind], rowId: id }));
      } catch (error) {
        if (code(error) === 404) return null;
        throw error;
      }
    },
    async insert<K extends RecordKind>(kind: K, record: Row<K>) {
      const { id, ...data } = record;
      await sdk.createRow({ databaseId, tableId: tables[kind], rowId: id, data, permissions: [] });
    },
    async update<K extends RecordKind>(kind: K, id: string, data: Partial<Row<K>>) {
      await sdk.updateRow({ databaseId, tableId: tables[kind], rowId: id, data, permissions: [] });
    },
    async claim(actor, action, slot) {
      const rowId = createHash("sha256")
        .update(JSON.stringify([actor, action, slot]))
        .digest("hex")
        .slice(0, 36);
      try {
        await sdk.createRow({
          databaseId,
          tableId: "workspace_rate",
          rowId,
          data: { actor, action, slot },
          permissions: [],
        });
        return true;
      } catch (error) {
        if (code(error) === 409) return false;
        throw error;
      }
    },
  };
}

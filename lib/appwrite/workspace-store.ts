import "server-only";
import { createHash } from "node:crypto";
import { WorkspaceError } from "../workspace";
import { APPWRITE } from "./config";
import { ID, Query, workspaceClient } from "./server";
import type {
  ForumRecord,
  Inquiry,
  RecordKind,
  WorkspaceStore,
  Filters,
  WorkspaceAudit,
  Correspondence,
} from "../workspace";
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
  async function completeRows(tableId: string, queries: string[]) {
    const all = [];
    let cursor: string | undefined;
    for (let page = 0; page < 10; page++) {
      const result = await sdk.listRows({
        databaseId,
        tableId,
        ttl: 0,
        queries: [...queries, Query.limit(100), ...(cursor ? [Query.cursorAfter(cursor)] : [])],
      });
      all.push(...result.rows);
      if (result.rows.length < 100) return all;
      cursor = result.rows.at(-1)?.$id;
    }
    throw new WorkspaceError(503, "Workspace exceeds isolated review capacity.");
  }
  // Touch the exact authoritative ancestor snapshots inside the same transaction.
  // A concurrent moderation operation then conflicts rather than approving against stale ancestry.
  async function guardForum(guards: readonly ForumRecord[], transactionId: string) {
    for (const guard of guards) {
      const args = { databaseId, tableId: tables.forum, rowId: guard.id, transactionId };
      // Reassert the existing server-only ACL without writing a stale content/status value.
      // Read after staging as well: a hide between the earlier domain read and staging
      // must not be overwritten by a stale status touch.
      await sdk.updateRow({ ...args, permissions: [] });
      const current = project("forum", await sdk.getRow(args));
      if (Object.entries(guard).some(([key, value]) => current[key as keyof ForumRecord] !== value))
        throw new WorkspaceError(409, "Parent discussion changed; refresh.");
    }
  }
  return {
    newId: () => ID.unique(),
    async list<K extends RecordKind>(kind: K, filters: Filters) {
      const result = await completeRows(tables[kind], [
        ...Object.entries(filters).map(([key, value]) => Query.equal(key, value)),
        Query.orderDesc("$createdAt"),
      ]);
      return result.map((row) => project(kind, row));
    },
    async get<K extends RecordKind>(kind: K, id: string) {
      try {
        return project(kind, await sdk.getRow({ databaseId, tableId: tables[kind], rowId: id }));
      } catch (error) {
        if (code(error) === 404) return null;
        throw error;
      }
    },
    async insert<K extends RecordKind>(kind: K, record: Row<K>, guards: readonly ForumRecord[] = []) {
      const { id, ...data } = record;
      const args = { databaseId, tableId: tables[kind], rowId: id, data, permissions: [] };
      if (!guards.length) {
        await sdk.createRow(args);
        return;
      }
      const transaction = await sdk.createTransaction({ ttl: 30 });
      const transactionId = transaction.$id;
      let committed = false;
      try {
        await guardForum(guards, transactionId);
        await sdk.createRow({ ...args, transactionId });
        await sdk.updateTransaction({ transactionId, commit: true });
        committed = true;
      } catch (e) {
        if (code(e) === 409) throw new WorkspaceError(409, "Parent discussion changed; refresh.");
        throw e;
      } finally {
        if (!committed) await sdk.updateTransaction({ transactionId, rollback: true }).catch(() => {});
      }
    },
    async update<K extends RecordKind>(
      kind: K,
      id: string,
      data: Partial<Row<K>>,
      expected: Row<K>,
      audit: WorkspaceAudit,
      guards: readonly ForumRecord[] = [],
    ) {
      const transaction = await sdk.createTransaction({ ttl: 30 }),
        transactionId = transaction.$id;
      let committed = false;
      try {
        const args = { databaseId, tableId: tables[kind], rowId: id, transactionId };
        await sdk.updateRow({ ...args, permissions: [] });
        const current = project(kind, await sdk.getRow(args));
        if (
          Object.entries(expected).some(([key, value]) => current[key as keyof typeof current] !== value)
        )
          throw new WorkspaceError(409, "Record changed; refresh.");
        await guardForum(guards, transactionId);
        await sdk.updateRow({ ...args, data, permissions: [] });
        const { id: auditId, ...auditData } = audit;
        await sdk.createRow({
          databaseId,
          tableId: "workspace_audit",
          rowId: auditId,
          data: auditData,
          permissions: [],
          transactionId,
        });
        await sdk.updateTransaction({ transactionId, commit: true });
        committed = true;
      } catch (e) {
        if (code(e) === 409) throw new WorkspaceError(409, "Record changed; refresh.");
        throw e;
      } finally {
        if (!committed) await sdk.updateTransaction({ transactionId, rollback: true }).catch(() => {});
      }
    },
    async correspondence(inquiryId) {
      const rows = await completeRows("inquiry_messages", [
        Query.equal("inquiryId", inquiryId),
        Query.orderAsc("$createdAt"),
      ]);
      return rows.map(
        (r) =>
          ({
            id: r.$id,
            inquiryId: r.inquiryId,
            owner: r.owner,
            direction: r.direction,
            body: r.body,
            at: r.at,
          }) as Correspondence,
      );
    },
    async appendCorrespondence(record, expected, audit) {
      const transaction = await sdk.createTransaction({ ttl: 30 }),
        transactionId = transaction.$id;
      let committed = false;
      try {
        const args = { databaseId, tableId: tables.inquiry, rowId: expected.id, transactionId };
        // Stage a permissions-only touch to conflict with concurrent lifecycle decisions;
        // never write the prior status back while preparing correspondence.
        await sdk.updateRow({ ...args, permissions: [] });
        const current = project("inquiry", await sdk.getRow(args));
        if (
          Object.entries(expected).some(([key, value]) => current[key as keyof typeof current] !== value)
        )
          throw new WorkspaceError(409, "Inquiry changed; refresh.");
        const { id, ...data } = record;
        await sdk.createRow({
          databaseId,
          tableId: "inquiry_messages",
          rowId: id,
          data,
          permissions: [],
          transactionId,
        });
        const { id: auditId, ...auditData } = audit;
        await sdk.createRow({
          databaseId,
          tableId: "workspace_audit",
          rowId: auditId,
          data: auditData,
          permissions: [],
          transactionId,
        });
        await sdk.updateTransaction({ transactionId, commit: true });
        committed = true;
      } catch (e) {
        if (code(e) === 409) throw new WorkspaceError(409, "Inquiry changed; refresh.");
        throw e;
      } finally {
        if (!committed) await sdk.updateTransaction({ transactionId, rollback: true }).catch(() => {});
      }
    },
    async audit() {
      const r = await sdk.listRows({
        databaseId,
        tableId: "workspace_audit",
        ttl: 0,
        queries: [Query.orderDesc("$createdAt"), Query.limit(100)],
      });
      return r.rows.map(
        (x) =>
          ({
            id: x.$id,
            actor: x.actor,
            operation: x.operation,
            resourceId: x.resourceId,
            resourceKind: x.resourceKind,
            at: x.at,
            outcome: x.outcome,
          }) as WorkspaceAudit,
      );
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

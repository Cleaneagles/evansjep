import { Query, type TablesDB } from "node-appwrite";
import type { JournalStore } from "../commercial-journal.ts";

const databaseId = "evans_jep_core";
const tableId = "commercial_journal_v1";

export function appwriteCommercialStore(sdk: Pick<TablesDB, "listRows" | "createRow">): JournalStore {
  return {
    async read(stream) {
      const result = await sdk.listRows({
        databaseId, tableId, ttl: 0, total: true,
        queries: [Query.equal("stream", stream), Query.orderAsc("sequence"), Query.limit(65)],
      });
      if (result.total !== result.rows.length || result.rows.length > 64) throw new Error("Commercial journal capacity exceeded");
      return result.rows.map((row) => {
        if (!Array.isArray(row.$permissions) || row.$permissions.length !== 0 ||
            typeof row.stream !== "string" || typeof row.sequence !== "number" || typeof row.payload !== "string")
          throw new Error("Unexpected commercial journal row");
        return { id: row.$id, stream: row.stream, sequence: row.sequence, payload: row.payload };
      });
    },
    async append(row) {
      try {
        await sdk.createRow({
          databaseId, tableId, rowId: row.id, permissions: [],
          data: { stream: row.stream, sequence: row.sequence, payload: row.payload },
        });
        return true;
      } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === 409) return false;
        throw error;
      }
    },
  };
}

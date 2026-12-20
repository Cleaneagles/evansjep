import { readPages } from "@/lib/appwrite/pages";
import "server-only";
import { randomUUID } from "node:crypto";
import { libraryClient, Query } from "./server";
import { APPWRITE } from "./config";
import { librarySnapshot, type LibraryStore, type LibrarySnapshot } from "../member-library";
const databaseId = APPWRITE.databaseId,
  tableId = "member_collections";
function code(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e ? e.code : null;
}
export function appwriteLibrary(): LibraryStore {
  const sdk = libraryClient();
  async function get(owner: string, transactionId?: string) {
    try {
      const r = await sdk.getRow({ databaseId, tableId, rowId: owner, transactionId });
      const value = librarySnapshot.parse(JSON.parse(String(r.payload)));
      if (r.$id !== owner || value.owner !== owner || r.owner !== owner) throw Error("Owner mismatch");
      return value;
    } catch (e) {
      if (code(e) === 404) return null;
      throw e;
    }
  }
  return {
    get,
    newVersion: randomUUID,
    async commit(owner, expected, next: LibrarySnapshot | null) {
      if (next && next.owner !== owner) throw Error("Owner mismatch");
      const transaction = await sdk.createTransaction({ ttl: 30 });
      const transactionId = transaction.$id;
      let committed = false;
      try {
        const current = await get(owner, transactionId);
        if ((current?.version ?? null) !== expected) return false;
        const args = { databaseId, tableId, rowId: owner, transactionId };
        if (!next) {
          if (current) await sdk.deleteRow(args);
          else return true;
        } else {
          const data = {
            owner,
            closure_at: next.closureRequestedAt ?? "",
            payload: JSON.stringify(next),
          };
          if (current) await sdk.updateRow({ ...args, data, permissions: [] });
          else await sdk.createRow({ ...args, data, permissions: [] });
        }
        await sdk.updateTransaction({ transactionId, commit: true });
        committed = true;
        return true;
      } catch (e) {
        if (code(e) === 409) return false;
        throw e;
      } finally {
        if (!committed) await sdk.updateTransaction({ transactionId, rollback: true }).catch(() => {});
      }
    },
  };
}

export async function closureRequests() {
  const sdk = libraryClient();
  const rows = await readPages((page) =>
    sdk.listRows({
      databaseId,
      tableId,
      ttl: 0,
      queries: [
        Query.notEqual("closure_at", ""),
        Query.select(["$id", "owner", "closure_at"]),
        Query.orderDesc("closure_at"),
        ...page,
      ],
    }),
  );
  return rows.map((x) => ({ owner: x.owner, requestedAt: x.closure_at }));
}

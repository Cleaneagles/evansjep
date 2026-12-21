import "server-only";
import { createHash } from "node:crypto";
import { Query, editorialClient } from "./server";
import { APPWRITE } from "./config";
import { editorialRevision, type EditorialRevision, type EditorialStore } from "../editorial-workflow";
const databaseId = APPWRITE.databaseId,
  tableId = "editorial_revisions";
function code(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e ? e.code : null;
}
function decode(row: Record<string, unknown>): EditorialRevision {
  const r = editorialRevision.parse(JSON.parse(String(row.payload)));
  if (
    r.slug !== row.slug ||
    r.revision !== row.revision ||
    !Number.isInteger(r.revision) ||
    r.revision < 1
  )
    throw new Error("Editorial integrity failure");
  return r;
}
export function appwriteEditorial(): EditorialStore {
  const sdk = editorialClient();
  async function rows(queries: string[]) {
    const result: EditorialRevision[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 20; page++) {
      const batch = await sdk.listRows({
        databaseId,
        tableId,
        ttl: 0,
        queries: [...queries, Query.limit(100), ...(cursor ? [Query.cursorAfter(cursor)] : [])],
      });
      result.push(...batch.rows.map(decode));
      if (batch.rows.length < 100) return result;
      cursor = batch.rows.at(-1)?.$id;
    }
    // Never show outdated versions when the full revision set exceeds the review bound.
    throw new Error("Editorial review capacity exceeded");
  }
  return {
    async latest(slug) {
      const r = await sdk.listRows({
        databaseId,
        tableId,
        ttl: 0,
        queries: [Query.equal("slug", slug), Query.orderDesc("revision"), Query.limit(1)],
      });
      return r.rows[0] ? decode(r.rows[0]) : null;
    },
    async list() {
      const current = new Map<string, EditorialRevision>();
      for (const r of await rows([Query.orderAsc("$id")]))
        if ((current.get(r.slug)?.revision ?? 0) < r.revision) current.set(r.slug, r);
      return [...current.values()].sort((a, b) => b.at.localeCompare(a.at));
    },
    history: (slug) => rows([Query.equal("slug", slug), Query.orderDesc("revision")]),
    async append(r) {
      const rowId = createHash("sha256")
        .update(JSON.stringify([r.slug, r.revision]))
        .digest("hex")
        .slice(0, 36);
      try {
        await sdk.createRow({
          databaseId,
          tableId,
          rowId,
          data: { slug: r.slug, revision: r.revision, payload: JSON.stringify(r) },
          permissions: [],
        });
        return true;
      } catch (e) {
        if (code(e) === 409) return false;
        throw e;
      }
    },
  };
}

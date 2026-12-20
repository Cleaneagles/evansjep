import { Query } from "node-appwrite";

// Read at most 1,000 records plus a single overflow probe. Never return a
// partial administrative queue as if it were complete.
export async function readPages<T extends { $id: string }>(
  read: (pagination: string[]) => Promise<{ rows: T[] }>,
): Promise<T[]> {
  const items: T[] = [];
  const seen = new Set<string>();
  for (;;) {
    const cursor = items.at(-1)?.$id;
    const limit = items.length === 1000 ? 1 : 100;
    const { rows } = await read([Query.limit(limit), ...(cursor ? [Query.cursorAfter(cursor)] : [])]);
    if (rows.length > limit || items.length + rows.length > 1000) {
      throw new Error("Isolated review capacity exceeded");
    }
    for (const row of rows) {
      if (!row.$id || seen.has(row.$id)) throw new Error("Inconsistent row cursor");
      seen.add(row.$id);
      items.push(row);
    }
    if (rows.length < limit) return items;
  }
}

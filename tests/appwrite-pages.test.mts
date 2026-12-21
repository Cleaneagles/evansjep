import assert from "node:assert/strict";
import { test } from "node:test";
import { readPages } from "../lib/appwrite/pages.ts";

function fixture(size: number) {
  const records = Array.from({ length: size }, (_, n) => ({ $id: String(n) }));
  return async (queries: string[]) => {
    const [limit, cursor] = queries.map((query) => JSON.parse(query));
    assert.equal(limit.method, "limit");
    if (cursor) assert.equal(cursor.method, "cursorAfter");
    const start = cursor ? Number(cursor.values[0]) + 1 : 0;
    return { rows: records.slice(start, start + limit.values[0]) };
  };
}

test("cursor pages include every row through exact review capacity", async () => {
  for (const size of [0, 1, 99, 100, 101, 250, 1000]) {
    const rows = await readPages(fixture(size));
    assert.deepEqual(
      rows.map((r) => r.$id),
      Array.from({ length: size }, (_, i) => String(i)),
    );
  }
});

test("over-capacity, duplicate, missing and interrupted pages fail closed", async () => {
  await assert.rejects(readPages(fixture(1001)), /capacity/);
  await assert.rejects(
    readPages(async () => ({ rows: [{ $id: "" }] })),
    /cursor/,
  );
  await assert.rejects(
    readPages(async () => fixture(100)(['{"method":"limit","values":[100]}'])),
    /cursor/,
  );
  await assert.rejects(
    readPages(async (queries) => {
      if (queries.length > 1) throw new Error("Unavailable");
      return fixture(101)(queries);
    }),
    /Unavailable/,
  );
});

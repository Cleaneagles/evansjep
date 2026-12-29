import assert from "node:assert/strict";
import { test } from "node:test";
import { Query } from "node-appwrite";
import { appwriteCommercialStore } from "../lib/appwrite/commercial-store.ts";

const row = { id: "fixture-row", stream: "fixture-stream", sequence: 1, payload: "{}" };
const providerRow = { $id: row.id, $permissions: [], stream: row.stream, sequence: row.sequence, payload: row.payload };
function fake(total = 1, rows: unknown[] = [providerRow], conflict = false) {
  const calls: unknown[] = [];
  const sdk = {
    async listRows(options: unknown) { calls.push(options); return { total, rows }; },
    async createRow(options: unknown) { calls.push(options); if (conflict) throw { code: 409 }; return providerRow; },
  };
  return { calls, store: appwriteCommercialStore(sdk as unknown as Parameters<typeof appwriteCommercialStore>[0]) };
}

test("Appwrite journal reads one ordered stream without cache and appends with no direct ACL", async () => {
  const { store, calls } = fake();
  assert.deepEqual(await store.read(row.stream), [row]);
  assert.equal(await store.append(row), true);
  assert.deepEqual(calls, [
    { databaseId: "evans_jep_core", tableId: "commercial_journal_v1", ttl: 0, total: true,
      queries: [Query.equal("stream", row.stream), Query.orderAsc("sequence"), Query.limit(65)] },
    { databaseId: "evans_jep_core", tableId: "commercial_journal_v1", rowId: row.id, permissions: [],
      data: { stream: row.stream, sequence: 1, payload: "{}" } },
  ]);
});
test("Appwrite adapter rejects exposed or incomplete streams and maps duplicate creation to conflict", async () => {
  for (const instance of [fake(2), fake(1, [{ ...providerRow, $permissions: ["read(\"any\")"] }]),
    fake(1, [{ ...providerRow, sequence: "1" }]), fake(65, Array(65).fill(providerRow))]) {
    await assert.rejects(instance.store.read(row.stream));
  }
  assert.equal(await fake(1, [providerRow], true).store.append(row), false);
});

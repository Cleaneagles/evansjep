import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  mutateLibrary,
  ownedLibrary,
  visibleLibrary,
  type LibraryStore,
  type LibrarySnapshot,
  type Resource,
} from "../lib/member-library.ts";
import { WorkspaceError } from "../lib/workspace.ts";
const a = { id: "member-a", verified: true, labels: [] },
  b = { id: "member-b", verified: true, labels: [] };
const resource: Resource = {
  id: "engineering:software",
  title: "Synthetic lesson",
  href: "/engineering/software",
  kind: "engineering",
};
const resolve = async (id: string) => (id === resource.id ? resource : null);
const status = (code: number) => (e: unknown) => e instanceof WorkspaceError && e.status === code;
function fixture(): LibraryStore {
  const rows = new Map<string, LibrarySnapshot>();
  return {
    newVersion: randomUUID,
    async get(owner) {
      const r = rows.get(owner);
      return r ? structuredClone(r) : null;
    },
    async commit(owner, expected, next) {
      const current = rows.get(owner);
      if ((current?.version ?? null) !== expected) return false;
      if (next) rows.set(owner, structuredClone(next));
      else rows.delete(owner);
      return true;
    },
  };
}
test("consented import, account isolation, deduplication, progress and erasure", async () => {
  const s = fixture();
  await assert.rejects(
    mutateLibrary(
      s,
      { ...a, verified: false },
      { action: "save", expected: null, id: resource.id, progress: 0 },
      resolve,
    ),
    status(403),
  );
  await assert.rejects(
    mutateLibrary(s, a, { action: "import", expected: null, consent: false, items: [] }, resolve),
    status(400),
  );
  await assert.rejects(
    mutateLibrary(
      s,
      a,
      { action: "save", expected: null, id: resource.id, progress: 0, owner: b.id },
      resolve,
    ),
    status(400),
  );
  const first = await mutateLibrary(
    s,
    a,
    {
      action: "import",
      expected: null,
      consent: true,
      items: [
        { id: resource.id, progress: 20 },
        { id: resource.id, progress: 70 },
        { id: "unknown", progress: 100 },
      ],
    },
    resolve,
  );
  assert.equal(first.items.length, 1);
  assert.equal(first.items[0].progress, 70);
  assert.deepEqual((await ownedLibrary(s, b)).items, []);
  await assert.rejects(
    mutateLibrary(s, b, { action: "progress", expected: null, id: resource.id, progress: 90 }, resolve),
    status(404),
  );
  await assert.rejects(
    mutateLibrary(s, a, { action: "progress", expected: null, id: resource.id, progress: 90 }, resolve),
    status(409),
  );
  const second = await mutateLibrary(
    s,
    a,
    {
      action: "import",
      expected: first.version,
      consent: true,
      items: [{ id: resource.id, progress: 10 }],
    },
    resolve,
  );
  assert.equal(second.items[0].progress, 70);
  const third = await mutateLibrary(
    s,
    a,
    { action: "progress", expected: second.version, id: resource.id, progress: 100 },
    resolve,
  );
  assert.equal(third.items[0].progress, 100);
  const hidden = await visibleLibrary(third, async () => null);
  assert.equal(hidden.items.length, 0);
  assert.equal(hidden.unavailableCount, 1);
  const deleted = await mutateLibrary(
    s,
    a,
    { action: "erase", expected: third.version, confirm: "ERASE LIBRARY" },
    resolve,
  );
  assert.equal(deleted.version, null);
  assert.equal(await s.get(a.id), null);
});
test("owner-scoped closure request, preferences, cancellation, revision conflicts and independent account deletion", async () => {
  const s = fixture();
  const settings = await mutateLibrary(
    s,
    a,
    { action: "preferences", expected: null, preferences: { textSize: "large", readingMode: "dark" } },
    resolve,
  );
  const req = await mutateLibrary(
    s,
    a,
    { action: "closure", expected: settings.version, confirm: "REQUEST ACCOUNT CLOSURE" },
    resolve,
  );
  assert.ok(req.closureRequestedAt);
  assert.equal((await ownedLibrary(s, b)).closureRequestedAt, null);
  await assert.rejects(
    mutateLibrary(s, a, { action: "erase", expected: req.version, confirm: "ERASE LIBRARY" }, resolve),
    status(409),
  );
  const cleared = await mutateLibrary(
    s,
    a,
    { action: "cancel-closure", expected: req.version },
    resolve,
  );
  assert.equal(cleared.closureRequestedAt, null);
  const concurrent = await Promise.allSettled([
    mutateLibrary(
      s,
      a,
      { action: "save", expected: cleared.version, id: resource.id, progress: 30 },
      resolve,
    ),
    mutateLibrary(
      s,
      a,
      { action: "save", expected: cleared.version, id: resource.id, progress: 70 },
      resolve,
    ),
  ]);
  assert.equal(concurrent.filter((x) => x.status === "fulfilled").length, 1);
});

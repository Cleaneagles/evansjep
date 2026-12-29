import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { commercialJournalConfig } from "../lib/commercial-access.ts";
import { checkpointCommercialJournal, readCommercialJournal, seedCommercialJournal, writeCommercialJournal, type JournalRow, type JournalStore } from "../lib/commercial-journal.ts";
import type { Operation } from "../lib/commercial-approvals.ts";

const env = {
  EJ_MEMBER_REVIEW: "true", EJ_MEMBER_ORIGIN: "http://127.0.0.1:3000",
  EJ_COMMERCIAL_REVIEW: "true", EJ_APPWRITE_ACCEPTANCE: "true",
  EJ_COMMERCIAL_OPERATOR: "fixture-operator", EJ_COMMERCIAL_FOUNDER: "fixture-founder",
  EJ_COMMERCIAL_SCHOOL: "fixture-school", EJ_COMMERCIAL_COMMUNITY: "fixture-community",
  EJ_COMMERCIAL_STAFF_TEAM: "staff", EJ_COMMERCIAL_SCHOOL_TEAM: "school", EJ_COMMERCIAL_COMMUNITY_TEAM: "community",
  EJ_COMMERCIAL_OPERATOR_MEMBERSHIP: "operator-member", EJ_COMMERCIAL_FOUNDER_MEMBERSHIP: "founder-member",
  EJ_COMMERCIAL_SCHOOL_MEMBERSHIP: "school-member", EJ_COMMERCIAL_COMMUNITY_MEMBERSHIP: "community-member",
  EJ_COMMERCIAL_DATASET: "synthetic-01", APPWRITE_COMMERCIAL_KEY: "fixture",
};
const config = commercialJournalConfig(env);
assert.ok(config);
const now = Date.UTC(2026, 11, 1);
const school = "EJ-SAMPLE-101";
const community = "EJ-SAMPLE-102";
const actor = (role: string) => "fixture-" + role;
function open(path: string) {
  const db = new DatabaseSync(path);
  db.exec("CREATE TABLE IF NOT EXISTS journal (id TEXT PRIMARY KEY, stream TEXT NOT NULL, sequence INTEGER NOT NULL, payload TEXT NOT NULL, UNIQUE(stream, sequence))");
  const store: JournalStore = {
    async read(stream) {
      return db.prepare("SELECT id, stream, sequence, payload FROM journal WHERE stream=? ORDER BY sequence").all(stream) as JournalRow[];
    },
    async append(row) {
      return db.prepare("INSERT INTO journal VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING").run(row.id, row.stream, row.sequence, row.payload).changes === 1;
    },
  };
  return { db, store };
}
async function temporary<T>(run: (path: string) => Promise<T>) {
  const dir = await mkdtemp(join(tmpdir(), "ej-journal-"));
  try {
    return await run(join(dir, "fixture.sqlite"));
  } finally { await rm(dir, { recursive: true, force: true }); }
}
function command(operation: Operation, version: number, id = school) { return { id, operation, version }; }
async function apply(store: JournalStore, role: string, op: Operation, version: number, id = school) {
  const r = await writeCommercialJournal(store, config, actor(role), command(op, version, id), () => now + version);
  assert.equal(r.ok, true);
}
test("persistent review requires explicit dataset, dedicated key and distinct local acceptance actors", () => {
  for (const change of [
    { EJ_COMMERCIAL_DATASET: "" }, { EJ_COMMERCIAL_DATASET: "../bad" }, { APPWRITE_COMMERCIAL_KEY: "" },
    { EJ_APPWRITE_ACCEPTANCE: "false" }, { VERCEL_ENV: "production" }, { VERCEL_ENV: "preview" },
    { EJ_COMMERCIAL_SCHOOL: env.EJ_COMMERCIAL_OPERATOR },
  ]) assert.equal(commercialJournalConfig({ ...env, ...change }), null);
});
test("unseeded or inaccessible journal fails closed; explicit idempotent genesis binds assigned identities", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await assert.rejects(readCommercialJournal(store, config, actor("operator"), now));
      await seedCommercialJournal(store, config);
      await seedCommercialJournal(store, config);
      assert.equal(db.prepare("SELECT count(*) AS n FROM journal").get()?.n, 2);
      const changed = commercialJournalConfig({ ...env, EJ_COMMERCIAL_SCHOOL: "new-school" });
      assert.ok(changed);
      assert.equal(await readCommercialJournal(store, changed, actor("school"), now), null);
      await assert.rejects(readCommercialJournal(store, changed, actor("operator"), now));
      await assert.rejects(seedCommercialJournal(store, changed));
      const reassigned = commercialJournalConfig({ ...env, EJ_COMMERCIAL_SCHOOL_TEAM: "replacement" });
      assert.ok(reassigned);
      await assert.rejects(readCommercialJournal(store, reassigned, actor("school"), now));
      await assert.rejects(seedCommercialJournal(store, reassigned));
    } finally { db.close(); }
  });
});
test("decisions, immutable quotation snapshots and identity-linked history survive closing and reopening the database", async () => {
  await temporary(async path => {
    let connection = open(path);
    try {
      await seedCommercialJournal(connection.store, config);
      await apply(connection.store, "operator", "qualify", 1);
      await apply(connection.store, "operator", "essential", 2);
      await apply(connection.store, "founder", "approve", 3);
      await apply(connection.store, "operator", "share", 4);
      await apply(connection.store, "school", "revise", 5);
      await apply(connection.store, "operator", "expanded", 6);
      connection.db.close();
      connection = open(path);
      const schoolView = await readCommercialJournal(connection.store, config, actor("school"), now + 7);
      assert.equal(schoolView?.enquiries.length, 1);
      assert.equal(schoolView?.enquiries[0].revisions.length, 1);
      assert.equal(schoolView?.enquiries[0].events, undefined);
      const staff = await readCommercialJournal(connection.store, config, actor("founder"), now + 7);
      assert.equal(staff?.enquiries[0].revisions.length, 2);
      assert.equal(staff?.enquiries[0].events?.length, 6);
      await apply(connection.store, "founder", "approve", 7);
      await apply(connection.store, "operator", "share", 8);
      await apply(connection.store, "school", "confirm", 9);
      assert.deepEqual(await writeCommercialJournal(connection.store, config, actor("founder"), command("onboard", 10), () => now + 10), { ok: false, status: 403 });
      await apply(connection.store, "operator", "agreement", 10);
      await apply(connection.store, "founder", "onboard", 11);
      const rows = connection.db.prepare("SELECT payload FROM journal WHERE sequence > 1 ORDER BY sequence").all();
      assert.equal(rows.length, 11);
      const last = JSON.parse(String(rows.at(-1)?.payload));
      assert.equal(last.actor, actor("founder"));
      assert.equal(last.snapshot.revisions.length, 2);
      assert.equal(last.snapshot.stage, "onboarded");
      assert.equal(last.prior.length, 64);
    } finally { connection.db.close(); }
  });
});
test("two independent connections race one version and exactly one append wins", async () => {
  await temporary(async path => {
    const a = open(path), b = open(path);
    try {
      await seedCommercialJournal(a.store, config);
      let arrive = 0;
      let release: () => void = () => {};
      const ready = new Promise<void>((resolve) => { release = resolve; });
      const barrier = (store: JournalStore): JournalStore => ({
        read: store.read,
        async append(row) {
          if (++arrive === 2) release();
          await ready;
          return store.append(row);
        },
      });
      const results = await Promise.all([
        writeCommercialJournal(barrier(a.store), config, actor("operator"), command("qualify", 1), () => now),
        writeCommercialJournal(barrier(b.store), config, actor("operator"), command("decline", 1), () => now),
      ]);
      assert.equal(results.filter(r => r.ok).length, 1);
      assert.deepEqual(results.find(r => !r.ok), { ok: false, status: 409 });
      assert.equal(a.db.prepare("SELECT count(*) AS n FROM journal WHERE sequence=2").get()?.n, 1);
      const snapshot = await readCommercialJournal(b.store, config, actor("operator"), now);
      assert.equal(snapshot?.enquiries[0].version, 2);
    } finally { a.db.close(); b.db.close(); }
  });
});
test("clients cannot reach another stream, unassigned users do not read, and forged metadata never appends", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await seedCommercialJournal(store, config);
      let reads = 0;
      const guarded: JournalStore = { async read(stream) { reads++; return store.read(stream); }, append: store.append };
      assert.equal(await readCommercialJournal(guarded, config, "unassigned", now), null);
      assert.deepEqual(await writeCommercialJournal(guarded, config, actor("school"), command("confirm", 1, community)), { ok: false, status: 403 });
      assert.deepEqual(await writeCommercialJournal(guarded, config, actor("operator"), { ...command("qualify", 1), actor: actor("founder") }), { ok: false, status: 400 });
      assert.equal(reads, 0);
      const view = await readCommercialJournal(guarded, config, actor("school"), now);
      assert.equal(reads, 1);
      assert.equal(view?.enquiries[0].id, school);
      assert.equal(db.prepare("SELECT count(*) AS n FROM journal").get()?.n, 2);
    } finally { db.close(); }
  });
});
test("changed historical payloads, missing intermediate versions, and wrong snapshots fail closed", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await seedCommercialJournal(store, config);
      await apply(store, "operator", "qualify", 1);
      await apply(store, "operator", "essential", 2);
      const row = db.prepare("SELECT id,payload FROM journal WHERE sequence=2").get();
      assert.ok(row);
      const modified = JSON.parse(String(row.payload));
      modified.snapshot.outcome = "changed";
      db.prepare("UPDATE journal SET payload=? WHERE id=?").run(JSON.stringify(modified), row.id);
      await assert.rejects(readCommercialJournal(store, config, actor("school"), now));
      db.prepare("UPDATE journal SET payload=? WHERE id=?").run(row.payload, row.id);
      db.prepare("DELETE FROM journal WHERE id=?").run(row.id);
      await assert.rejects(writeCommercialJournal(store, config, actor("founder"), command("approve", 3), () => now + 4));
    } finally { db.close(); }
  });
});

test("seed script in an unconfigured process refuses before importing provider SDK", async () => {
  const { spawnSync } = await import("node:child_process");
  const result = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
    "scripts/seed-commercial-acceptance.mjs", "--seed"], {
    env: { PATH: process.env.PATH, HOME: process.env.HOME, CI: "true" }, encoding: "utf8",
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /No provider calls made/);
});

test("committed but lost acknowledgement is safely recoverable from a fresh process; replay is a conflict", async () => {
  await temporary(async path => {
    const connection = open(path);
    try {
      await seedCommercialJournal(connection.store, config);
      const lost: JournalStore = {
        read: connection.store.read,
        async append(row) {
          await connection.store.append(row);
          throw new Error("simulated network loss after commit");
        },
      };
      await assert.rejects(writeCommercialJournal(lost, config, actor("operator"), command("qualify", 1), () => now));
      const { spawnSync } = await import("node:child_process");
      const result = spawnSync(process.execPath, ["--input-type=module", "-e",
        "import {DatabaseSync} from 'node:sqlite'; const db=new DatabaseSync(process.argv[1],{readOnly:true}); console.log(db.prepare('SELECT count(*) AS n FROM journal WHERE sequence=2').get().n); db.close();", path],
      { encoding: "utf8" });
      assert.equal(result.status, 0);
      assert.equal(result.stdout.trim(), "1");
      assert.deepEqual(await writeCommercialJournal(connection.store, config, actor("operator"), command("qualify", 1), () => now + 1), { ok: false, status: 409 });
      const view = await readCommercialJournal(connection.store, config, actor("operator"), now + 1);
      assert.equal(view?.enquiries[0].version, 2);
    } finally { connection.db.close(); }
  });
});

const registrationPath = [
  ["operator", "qualify"], ["operator", "expanded"], ["founder", "approve"], ["operator", "share"],
  ["school", "confirm"], ["operator", "agreement"], ["founder", "onboard"], ["school", "register"],
  ["operator", "verify"], ["founder", "activate"],
] as const;

test("registration is scoped to the confirmed client and requires separate verification and activation", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await seedCommercialJournal(store, config);
      let version = 1;
      for (const [role, op] of registrationPath) {
        for (const wrong of ["school", "community", "operator", "founder"].filter(candidate => candidate !== role)) {
          assert.deepEqual(await writeCommercialJournal(store, config, actor(wrong), command(op, version), () => now + version),
            { ok: false, status: 403 });
        }
        if (op === "register") {
          const forged = { ...command(op, version), organization: "other" };
          assert.deepEqual(await writeCommercialJournal(store, config, actor(role), forged), { ok: false, status: 400 });
        }
        if (op === "verify") {
          assert.deepEqual(await writeCommercialJournal(store, config, actor("founder"), command("activate", version), () => now + version),
            { ok: false, status: 403 });
        }
        await apply(store, role, op, version++);
      }
      const other = await readCommercialJournal(store, config, actor("community"), now + version);
      assert.equal(other?.enquiries.length, 1);
      assert.equal(other?.enquiries[0].engagement, null);
      await apply(store, "operator", "submitWork", version++);
      await apply(store, "school", "rework", version++);
      for (let index = 0; index < 4; index++) {
        await apply(store, "operator", "submitWork", version++);
        await apply(store, "school", "acceptWork", version++);
        const client = await readCommercialJournal(store, config, actor("school"), now + version);
        assert.equal(client?.enquiries[0].engagement?.completed, index + 1);
        assert.equal(client?.enquiries[0].events, undefined);
        assert.equal(JSON.stringify(client).includes("fixture-"), false);
      }
      await apply(store, "founder", "close", version++);
      const closed = await readCommercialJournal(store, config, actor("school"), now + version);
      assert.equal(closed?.enquiries[0].status, "Engagement complete");
      assert.deepEqual(closed?.enquiries[0].operations, []);
      assert.equal(closed?.enquiries[0].engagement?.milestones.every(item => item.status === "Accepted"), true);
    } finally { db.close(); }
  });
});

test("revocation survives restart, hides the enquiry and defeats a stale acceptance", async () => {
  await temporary(async path => {
    let connection = open(path);
    try {
      await seedCommercialJournal(connection.store, config);
      let version = 1;
      for (const [role, op] of registrationPath) await apply(connection.store, role, op, version++);
      await apply(connection.store, "operator", "submitWork", version++);
      await apply(connection.store, "founder", "revoke", version);
      connection.db.close();
      connection = open(path);
      assert.deepEqual((await readCommercialJournal(connection.store, config, actor("school"), now + version))?.enquiries, []);
      assert.deepEqual(await writeCommercialJournal(connection.store, config, actor("school"), command("acceptWork", version)),
        { ok: false, status: 403 });
      const staff = await readCommercialJournal(connection.store, config, actor("operator"), now + version);
      assert.equal(staff?.enquiries[0].events?.at(-1)?.operation, "revoke");
      assert.deepEqual(staff?.enquiries[0].operations, []);
    } finally { connection.db.close(); }
  });
});

test("identity loss during journal read prevents the pending decision", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await seedCommercialJournal(store, config);
      let read = false;
      const guarded = { ...store, async read(stream: string) { read = true; return store.read(stream); } };
      const result = await writeCommercialJournal(guarded, config, actor("operator"), command("qualify", 1), () => now,
        async () => { assert.equal(read, true); return false; });
      assert.deepEqual(result, { ok: false, status: 403 });
      assert.equal(db.prepare("SELECT count(*) AS n FROM journal").get()?.n, 2);
    } finally { db.close(); }
  });
});

test("a declined registration cannot be reopened or activated", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await seedCommercialJournal(store, config);
      let version = 1;
      for (const [role, op] of registrationPath.slice(0, 8)) await apply(store, role, op, version++);
      await apply(store, "operator", "reject", version++);
      for (const [role, op] of [["school", "register"], ["founder", "activate"], ["operator", "verify"]] as const) {
        assert.deepEqual(await writeCommercialJournal(store, config, actor(role), command(op, version)), { ok: false, status: 403 });
      }
    } finally { db.close(); }
  });
});

test("a trusted checkpoint detects removal of a valid suffix and divergent replay without disclosing account details", async () => {
  await temporary(async path => {
    const { db, store } = open(path);
    try {
      await seedCommercialJournal(store, config);
      const first = await checkpointCommercialJournal(store, config);
      await apply(store, "operator", "qualify", 1);
      const next = await checkpointCommercialJournal(store, config, first);
      assert.deepEqual(Object.keys(next[0]), ["stream", "sequence", "digest"]);
      assert.equal(JSON.stringify(next).includes("fixture-"), false);
      await assert.rejects(checkpointCommercialJournal(store, config, []));
      await assert.rejects(checkpointCommercialJournal(store, config, [...next].reverse()));
      db.prepare("DELETE FROM journal WHERE sequence=2").run();
      await assert.rejects(checkpointCommercialJournal(store, config, next));
      await apply(store, "operator", "decline", 1);
      await assert.rejects(checkpointCommercialJournal(store, config, next));
      assert.equal((await checkpointCommercialJournal(store, config, first))[0].sequence, 2);
    } finally { db.close(); }
  });
});

test("checkpoint command refuses an unconfigured process before provider access", async () => {
  const { spawnSync } = await import("node:child_process");
  const result = spawnSync(process.execPath, ["scripts/check-commercial-history.mjs", "--initial"],
    { env: { PATH: process.env.PATH, CI: "true" }, encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /No provider calls made/);
  assert.equal(result.stdout, "");
});

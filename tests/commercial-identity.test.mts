import assert from "node:assert/strict";
import { test } from "node:test";
import { organizationBindings } from "../lib/commercial-access.ts";
import { resolveCommercialIdentity, sameCommercialIdentity } from "../lib/commercial-identity.ts";
import type { Seat } from "../lib/commercial-approvals.ts";

const env = {
  EJ_MEMBER_REVIEW: "true", EJ_MEMBER_ORIGIN: "http://127.0.0.1:3000", EJ_APPWRITE_ACCEPTANCE: "true",
  EJ_COMMERCIAL_REVIEW: "true", EJ_COMMERCIAL_OPERATOR: "staff-one", EJ_COMMERCIAL_FOUNDER: "staff-two",
  EJ_COMMERCIAL_SCHOOL: "client-one", EJ_COMMERCIAL_COMMUNITY: "client-two",
  EJ_COMMERCIAL_STAFF_TEAM: "staff", EJ_COMMERCIAL_SCHOOL_TEAM: "school", EJ_COMMERCIAL_COMMUNITY_TEAM: "community",
  EJ_COMMERCIAL_OPERATOR_MEMBERSHIP: "operator-member", EJ_COMMERCIAL_FOUNDER_MEMBERSHIP: "founder-member",
  EJ_COMMERCIAL_SCHOOL_MEMBERSHIP: "school-member", EJ_COMMERCIAL_COMMUNITY_MEMBERSHIP: "community-member",
};
const now = Date.UTC(2026, 11, 1);
const iso = (offset: number) => new Date(now + offset).toISOString();
const users = { operator: "staff-one", founder: "staff-two", school: "client-one", community: "client-two" };
function fixture(seat: Seat = "operator") {
  const userId = users[seat];
  const binding = organizationBindings(env)?.[seat];
  assert.ok(binding);
  const user = { $id: userId, emailVerification: true, status: true, mfa: true, impersonatorUserId: "" };
  const session = { $id: "session-one", userId, current: true, expire: iso(60000), factors: ["password", "totp"], mfaUpdatedAt: iso(-10) };
  const membership = { $id: binding.membershipId, teamId: binding.teamId, userId, confirm: true, roles: [binding.role] };
  const directory = {
    async user() { return user; },
    async session() { return session; },
    async membership(input: { teamId: string; membershipId: string }) {
      assert.deepEqual(input, { teamId: binding.teamId, membershipId: binding.membershipId });
      return membership;
    },
  };
  return { user, session, membership, directory, check: () => resolveCommercialIdentity(env, directory, () => now) };
}

test("all four seats require their assigned confirmed membership and a live session", async () => {
  for (const seat of Object.keys(users) as Seat[]) {
    const f = fixture(seat);
    const identity = await f.check();
    assert.equal(identity?.seat, seat);
    assert.equal(identity?.userId, users[seat]);
    f.membership.confirm = false;
    assert.equal(await f.check(), null);
    f.membership.confirm = true;
    f.session.current = false;
    assert.equal(await f.check(), null);
  }
});

test("staff MFA requires an enrolled user and a recently completed TOTP challenge", async () => {
  for (const seat of ["operator", "founder"] as const) {
    const f = fixture(seat);
    f.user.mfa = false;
    assert.equal(await f.check(), null);
    f.user.mfa = true;
    f.session.factors = ["password", "email"];
    assert.equal(await f.check(), null);
    f.session.factors = ["password", "totp"];
    for (const time of ["", "invalid", iso(1), iso(-1800000)]) {
      f.session.mfaUpdatedAt = time;
      assert.equal(await f.check(), null);
    }
    f.session.mfaUpdatedAt = iso(-1799999);
    assert.ok(await f.check());
    f.membership.roles.push(seat === "operator" ? "ej-founder" : "ej-operator");
    assert.equal(await f.check(), null);
    f.membership.roles = ["owner", "ej-operator", "ej-founder"];
    assert.equal(await f.check(), null);
  }
});

test("verified assigned client must own the configured organization", async () => {
  const f = fixture("school");
  f.user.mfa = false;
  f.session.factors = ["password"];
  assert.ok(await f.check());
  for (const change of [{ roles: ["member"] }, { teamId: "community" }, { userId: "client-two" }, { $id: "foreign" }]) {
    const original = { ...f.membership };
    Object.assign(f.membership, change);
    assert.equal(await f.check(), null);
    Object.assign(f.membership, original);
  }
});

test("impersonated, inactive, mismatched and expired identities fail closed", async () => {
  for (const change of [{ impersonatorUserId: "other" }, { status: false }, { emailVerification: false }, { $id: "other" }]) {
    const f = fixture();
    Object.assign(f.user, change);
    assert.equal(await f.check(), null);
  }
  for (const change of [{ userId: "other" }, { expire: iso(0) }, { expire: "invalid" }, { $id: "" }]) {
    const f = fixture();
    Object.assign(f.session, change);
    assert.equal(await f.check(), null);
  }
});

test("missing or overlapping bindings and hosted modes stop before contacting Appwrite", async () => {
  const f = fixture();
  f.directory.user = async () => { throw new Error("unexpected read"); };
  for (const change of [{ EJ_COMMERCIAL_OPERATOR_MEMBERSHIP: "" }, { EJ_COMMERCIAL_SCHOOL_TEAM: "staff" },
    { EJ_COMMERCIAL_FOUNDER_MEMBERSHIP: "operator-member" }, { VERCEL_ENV: "preview" }, { EJ_APPWRITE_ACCEPTANCE: "false" }]) {
    assert.equal(await resolveCommercialIdentity({ ...env, ...change }, f.directory), null);
  }
});

test("rechecking detects session replacement, role removal and provider failure", async () => {
  const f = fixture();
  const identity = await f.check();
  assert.ok(identity);
  assert.equal(sameCommercialIdentity(identity, await f.check()), true);
  f.session.$id = "session-two";
  assert.equal(sameCommercialIdentity(identity, await f.check()), false);
  f.membership.roles = [];
  assert.equal(sameCommercialIdentity(identity, await f.check()), false);
  f.directory.membership = async () => { throw new Error("unavailable"); };
  await assert.rejects(f.check());
});

test("acceptance metadata must match private table, strict columns and ready ordered unique index", async () => {
  const { journalSchemaReady } = await import("../lib/appwrite/journal-schema.ts");
  const { readFile } = await import("node:fs/promises");
  const schema = JSON.parse(await readFile("docs/engineering/appwrite-commercial-journal-schema.json", "utf8"));
  const ready = (field: object) => ({ ...field, status: "available" });
  const table = { ...schema, $id: schema.tableId, $permissions: [], enabled: true,
    columns: schema.columns.map(ready), indexes: schema.indexes.map(ready) };
  assert.equal(journalSchemaReady(table), true);
  for (const change of [{ rowSecurity: false }, { $permissions: ["read"] }, { enabled: false }, { databaseId: "other" },
    { columns: [] }, { indexes: [] }, { indexes: [{ ...table.indexes[0], status: "processing" }] },
    { indexes: [{ ...table.indexes[0], type: "key" }] }, { indexes: [{ ...table.indexes[0], columns: ["sequence", "stream"] }] }]) {
    assert.equal(journalSchemaReady({ ...table, ...change }), false);
  }
});

test("metadata inspection cannot use the commercial writer key or a hosted origin", async () => {
  const { spawnSync } = await import("node:child_process");
  for (const change of [{ APPWRITE_COMMERCIAL_KEY: "fixture" }, { VERCEL_ENV: "preview" }, { EJ_COMMERCIAL_SEED_ALLOWED: "true" }]) {
    const result = spawnSync(process.execPath, ["scripts/verify-commercial-table.mjs", "--inspect"], {
      env: { ...env, APPWRITE_COMMERCIAL_INSPECT_KEY: "fixture", ...change }, encoding: "utf8",
    });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /No provider calls made/);
  }
});

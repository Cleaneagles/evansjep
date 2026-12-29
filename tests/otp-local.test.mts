import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import {
  cleanOtpCheckout, otpAssignedUser, otpFixtureNames, otpLaunchInputsValid, otpLocalActionAllowed,
  otpLocalOrigin, otpRuntimeBase, prepareOtpRuntime,
} from "../lib/appwrite/otp-local.ts";
import { otpRoles } from "../lib/appwrite/otp-review.ts";

const inputs = {
  directoryKey: "synthetic-directory",
  sessionKey: "synthetic-session",
  ids: { operator: "fixture-op", founder: "fixture-founder", school: "fixture-school", community: "fixture-community" },
};
const parent = {
  PATH: "/fixture/bin", HOME: "/fixture/home",
  VERCEL_TOKEN: "not-forwarded", NEXT_PUBLIC_APPWRITE_PROJECT_ID: "not-forwarded", NODE_OPTIONS: "--inspect",
  APPWRITE_COMMERCIAL_KEY: "not-forwarded", EJ_COMMERCIAL_REVIEW: "true", EJ_COMMERCIAL_SEED_ALLOWED: "true",
  CONTACT_ENABLED: "true", EJ_WORKSPACE_REVIEW: "true", EJ_LIBRARY_REVIEW: "true",
};
function directory(userId: string) {
  const role = otpRoles.find(r => inputs.ids[r] === userId);
  assert.ok(role);
  return {
    $id: userId, name: otpFixtureNames[role], email: `fixture+${role}@gmail.com`,
    status: true, emailVerification: false, mfa: false,
  };
}
const lookup = async (userId: string) => directory(userId);

test("fresh checkout and hosted execution guards fail closed", () => {
  assert.equal(cleanOtpCheckout([".git", ".env.example", "package.json"]), true);
  for (const filename of [".env", ".env.local", ".env.production", ".env.production.local", ".vercel"]) {
    assert.equal(cleanOtpCheckout([".env.example", filename]), false);
  }
  for (const change of [{ VERCEL: "1" }, { VERCEL_ENV: "preview" }, { CI: "true" }, { CI: "1" }]) {
    assert.equal(otpRuntimeBase({ ...parent, ...change }), null);
  }
});

test("runtime receives only OS essentials and isolated OTP flags; unrelated credentials are excluded", async () => {
  const result = await prepareOtpRuntime(parent, inputs, lookup);
  assert.ok(result);
  const {env, evidence} = result;
  assert.equal(env.PATH, "/fixture/bin");
  assert.equal(env.EJ_MEMBER_ORIGIN, otpLocalOrigin);
  assert.equal(env.EJ_APPWRITE_ACCEPTANCE, "true");
  assert.equal(env.EJ_OTP_LOCAL_ONLY, "true");
  for (const name of ["EJ_COMMERCIAL_REVIEW", "EJ_COMMERCIAL_SEED_ALLOWED", "CONTACT_ENABLED", "EJ_WORKSPACE_REVIEW",
    "EJ_LIBRARY_REVIEW", "EJ_EDITORIAL_REVIEW", "EJ_MEMBER_EXPORT_REVIEW"]) assert.equal(env[name], "false");
  for (const name of ["VERCEL_TOKEN", "NEXT_PUBLIC_APPWRITE_PROJECT_ID", "NODE_OPTIONS", "APPWRITE_COMMERCIAL_KEY"])
    assert.equal(env[name], undefined);
  assert.deepEqual(evidence, otpRoles.map(role => ({ role, active: true, emailVerified: false, mfaEnabled: false })));
  assert.equal(env.EJ_OTP_OPERATOR_EMAIL, "fixture+operator@gmail.com");
  assert.equal(env.APPWRITE_OTP_DIRECTORY_READ_KEY, inputs.directoryKey);
});

test("preflight refuses invalid input before any provider lookup", async () => {
  let reads = 0;
  const read = async (id: string) => { reads++; return directory(id); };
  for (const bad of [
    { ...inputs, directoryKey: "" }, { ...inputs, sessionKey: inputs.directoryKey },
    { ...inputs, ids: { ...inputs.ids, founder: inputs.ids.operator } },
    { ...inputs, ids: { ...inputs.ids, founder: "not an ID" } },
  ]) {
    assert.equal(otpLaunchInputsValid(bad), false);
    assert.equal(await prepareOtpRuntime(parent, bad, read), null);
  }
  assert.equal(await prepareOtpRuntime({ ...parent, VERCEL: "1" }, inputs, read), null);
  assert.equal(reads, 0);
});

test("exact assigned account, active status, role names and Gmail aliases are checked", async () => {
  for (const change of [{ $id: "wrong" }, { name: "Unknown" }, { status: false },
    { email: "fixture@gmail.com" }, { email: "different+school@gmail.com" }, { email: "fixture+operator@gmail.com" }]) {
    assert.equal(await prepareOtpRuntime(parent, inputs, async id =>
      id === inputs.ids.school ? { ...directory(id), ...change } : directory(id)), null);
  }
  await assert.rejects(prepareOtpRuntime(parent, inputs, async () => { throw new Error("lookup denied"); }));
});

test("launcher blocks alternate account creation, password sign-in and recovery", async () => {
  const result = await prepareOtpRuntime(parent, inputs, lookup);
  assert.ok(result);
  const {env} = result;
  for (const action of ["signup", "login", "recovery-request", "recovery-confirm", "unknown"])
    assert.equal(otpLocalActionAllowed(env, { action }), false);
  for (const action of ["logout", "totp", "verify-request"]) assert.equal(otpLocalActionAllowed(env, { action }), true);
  assert.equal(otpAssignedUser(env, inputs.ids.operator), true);
  assert.equal(otpAssignedUser(env, "outside"), false);
  assert.equal(otpLocalActionAllowed(env, { action: "verify-confirm", userId: inputs.ids.school }), true);
  assert.equal(otpLocalActionAllowed(env, { action: "verify-confirm", userId: "outside" }), false);
  assert.equal(otpLocalActionAllowed({}, { action: "signup" }), true);
});

test("CLI help and non-interactive refusal do not need SDK or keys", () => {
  const run = (arg: string) => spawnSync(process.execPath, [
    "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/launch-otp-review.mjs", arg,
  ], { encoding: "utf8", env: { PATH: process.env.PATH, CI: "true" } });
  const help = run("--help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Read-only existing account preflight/);
  const blocked = run("--launch");
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /No automatic email sent/);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { createOtpCoordinator } from "../lib/appwrite/otp-challenge.ts";
import { activateMobileRole, type MobileProvider, type MobileInput } from "../lib/appwrite/otp-mobile.ts";
import { acquireMobileLock, mobileRuntimeAllowed } from "../lib/appwrite/otp-mobile-runtime.ts";
import type { OtpIdentity } from "../lib/appwrite/otp-review.ts";
import { otpFixtureNames } from "../lib/appwrite/otp-local.ts";

const identity: OtpIdentity = { role: "operator", userId: "fixture-op", email: "fixture+operator@gmail.com" };
const validCode = "012345";
const basePath = "/data/data/com.termux/files";
const runtime = {
  platform: "android", arch: "arm64", node: "24.24.0", tty: true,
  root: basePath + "/home/evansjep", home: basePath + "/home",
  exec: basePath + "/usr/bin/node", prefix: basePath + "/usr",
  env: { PATH: basePath + "/usr/bin" },
};

function fixture() {
  let now = 1_000_000;
  let verified = false;
  let stop = false;
  const calls = { directory: 0, issue: 0, exchange: 0, member: 0, current: 0, requestVerification: 0,
    confirmVerification: 0, discard: 0 };
  const member = () => ({ $id: identity.userId, email: identity.email, status: true,
    emailVerification: verified, mfa: false });
  const provider: MobileProvider = {
    async directory() { calls.directory++; return { ...member(), name: otpFixtureNames.operator }; },
    async issue() { calls.issue++; return { $id: "fixture-token", userId: identity.userId }; },
    async exchange(token, code) {
      calls.exchange++;
      assert.equal(token, "fixture-token");
      if (code !== validCode) throw Object.assign(new Error("fake denied"), { code: 401 });
      return { userId: identity.userId, secret: "fixture-session", expire: new Date(now + 600_000).toISOString() };
    },
    async discard(session) { calls.discard++; assert.equal(session.secret, "fixture-session"); },
    async member(secret) { calls.member++; assert.equal(secret, "fixture-session"); return member(); },
    async currentSession(secret) {
      calls.current++;
      assert.equal(secret, "fixture-session");
      return { userId: identity.userId, current: true, expire: new Date(now + 600_000).toISOString() };
    },
    async requestVerification(secret) {
      calls.requestVerification++;
      assert.equal(secret, "fixture-session");
      return { userId: identity.userId };
    },
    async confirmVerification(secret, userId, code) {
      calls.confirmVerification++;
      assert.equal(secret, "fixture-session");
      assert.equal(userId, identity.userId);
      assert.equal(code, validCode);
      verified = true;
    },
  };
  const input: MobileInput = {
    confirm: async () => true,
    code: async () => validCode,
    cancelled: () => stop,
  };
  const coordinator = createOtpCoordinator(() => now);
  return { calls, provider, input, run: () => activateMobileRole(identity, provider, input, coordinator, () => now),
    cancel: () => { stop = true; }, advance: (amount: number) => { now += amount; },
    verified: () => { verified = true; } };
}

test("Android private runtime and supported Node architecture required", () => {
  assert.equal(mobileRuntimeAllowed(runtime), true);
  for (const change of [
    { platform: "win32" }, { arch: "x64" }, { node: "26.0.0" }, { tty: false },
    { root: "/sdcard/evansjep" }, { root: runtime.home + "-other/evansjep" },
    { exec: "/usr/bin/node" }, { home: "/root" }, { prefix: "/usr" },
  ]) assert.equal(mobileRuntimeAllowed({ ...runtime, ...change }), false);
});

test("hosted, remote, inherited credentials, injection and TLS overrides rejected", () => {
  for (const key of ["CI", "VERCEL", "GITHUB_ACTIONS", "SSH_CONNECTION", "APPWRITE_API_KEY",
    "EJ_MEMBER_REVIEW", "NODE_OPTIONS", "NODE_PATH", "NODE_TLS_REJECT_UNAUTHORIZED", "HTTPS_PROXY",
    "NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "LD_PRELOAD"]) {
    assert.equal(mobileRuntimeAllowed({ ...runtime, env: { ...runtime.env, [key]: "1" } }), false);
  }
});

test("explicit sign-in permission required; cancel sends nothing", async () => {
  const f = fixture();
  f.input.confirm = async () => false;
  assert.equal((await f.run()).result, "cancelled");
  assert.equal(f.calls.issue, 0);
  assert.equal(f.calls.exchange, 0);
});

test("mismatched role, disabled account and enrolled MFA are denied before email", async () => {
  for (const change of [{ name: "wrong" }, { status: false }, { email: "wrong@gmail.com" }, { mfa: true }]) {
    const f = fixture();
    const directory = f.provider.directory;
    f.provider.directory = async id => ({ ...await directory(id), ...change });
    assert.equal((await f.run()).result, "blocked");
    assert.equal(f.calls.issue, 0);
  }
});

test("role assignment is rechecked immediately before provider issue", async () => {
  const f = fixture();
  const directory = f.provider.directory;
  f.provider.directory = async id => {
    const user = await directory(id);
    return f.calls.directory > 1 ? { ...user, name: "wrong" } : user;
  };
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.issue, 0);
});

test("sign-in, independent verified email and revocation produce sanitized success", async () => {
  const f = fixture();
  assert.deepEqual(await f.run(), { result: "passed", emailVerified: true, sessionRevoked: true });
  assert.equal(f.calls.issue, 1);
  assert.equal(f.calls.exchange, 1);
  assert.equal(f.calls.requestVerification, 1);
  assert.equal(f.calls.confirmVerification, 1);
  assert.equal(f.calls.discard, 1);
});

test("already verified identity does not send redundant verification email", async () => {
  const f = fixture();
  f.verified();
  assert.equal((await f.run()).result, "passed");
  assert.equal(f.calls.requestVerification, 0);
});

test("separate user participation mandatory for email verification and session always revoked", async () => {
  const f = fixture();
  f.input.confirm = async (_role, action) => action === "sign-in";
  assert.deepEqual(await f.run(), { result: "cancelled", sessionRevoked: true, cleanupUncertain: false });
  assert.equal(f.calls.requestVerification, 0);
  assert.equal(f.calls.discard, 1);
});

test("provider response alone is not proof of verification", async () => {
  const f = fixture();
  f.provider.confirmVerification = async () => undefined;
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.discard, 1);
});

test("verification token belongs to the exact active identity", async () => {
  const f = fixture();
  f.provider.requestVerification = async () => ({ userId: "wrong" });
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.confirmVerification, 0);
  assert.equal(f.calls.discard, 1);
});

test("current provider session mismatch never requests verification", async () => {
  const f = fixture();
  const current = f.provider.currentSession;
  f.provider.currentSession = async secret => ({ ...await current(secret), userId: "wrong" });
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.requestVerification, 0);
  assert.equal(f.calls.discard, 1);
});

test("at most five failed codes and no auto resend", async () => {
  const f = fixture();
  f.input.code = async () => "999999";
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.exchange, 5);
  assert.equal(f.calls.issue, 1);
});

test("malformed codes do not reach provider; local prompts bounded", async () => {
  const f = fixture();
  f.input.code = async () => "bad";
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.exchange, 0);
});

test("provider throttling stops instead of retrying", async () => {
  const f = fixture();
  let exchanges = 0;
  f.provider.exchange = async () => { exchanges++; throw Object.assign(new Error("throttle"), { code: 429 }); };
  assert.equal((await f.run()).result, "failed");
  assert.equal(exchanges, 1);
});

test("uncertain exchange stops and demands console cleanup without retry", async () => {
  const f = fixture();
  let exchanges = 0;
  f.provider.exchange = async () => { exchanges++; throw new Error("network failure"); };
  assert.deepEqual(await f.run(), { result: "failed", sessionRevoked: false, cleanupUncertain: true });
  assert.equal(exchanges, 1);
});

test("cleanup failure prevents false pass and blocks another role", async () => {
  const f = fixture();
  f.provider.discard = async () => { throw new Error("fake network"); };
  assert.deepEqual(await f.run(), { result: "failed", sessionRevoked: false, cleanupUncertain: true });
});

test("expired email-verification challenge is not forwarded", async () => {
  const f = fixture();
  f.input.code = async (_role, action) => {
    if (action === "verify-email") f.advance(600_001);
    return validCode;
  };
  assert.equal((await f.run()).result, "failed");
  assert.equal(f.calls.confirmVerification, 0);
  assert.equal(f.calls.discard, 1);
});

test("cancellation after exchange revokes the minted session", async () => {
  const f = fixture();
  const exchange = f.provider.exchange;
  f.provider.exchange = async (id, code) => {
    const session = await exchange(id, code);
    f.cancel();
    return session;
  };
  assert.deepEqual(await f.run(), { result: "cancelled", sessionRevoked: true, cleanupUncertain: false });
});

test("CLI help is offline and noninteractive doctor/check/activate refuse before SDK or secrets", () => {
  const run = (arg: string) => spawnSync(process.execPath, [
    "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/mobile-acceptance/launch.mjs", arg,
  ], { encoding: "utf8", env: { PATH: process.env.PATH, CI: "true" } });
  assert.equal(run("--help").status, 0);
  for (const mode of ["--doctor", "--check", "--activate"]) {
    const result = run(mode);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /BLOCKED/);
    assert.doesNotMatch(result.stdout, /hidden/);
  }
});

test("mobile lockfile is exactly the pinned root dependency closure", () => {
  const root = JSON.parse(readFileSync("package-lock.json", "utf8"));
  const mobile = JSON.parse(readFileSync("scripts/mobile-acceptance/package-lock.json", "utf8"));
  assert.deepEqual(Object.keys(mobile.packages).sort(), ["", "node_modules/bignumber.js",
    "node_modules/json-bigint", "node_modules/node-appwrite", "node_modules/undici"]);
  for (const key of Object.keys(mobile.packages).filter(Boolean)) {
    assert.deepEqual(mobile.packages[key], root.packages[key]);
  }
  assert.equal(mobile.packages[""].dependencies["node-appwrite"], "33.0.0");
});

test("missing session secret marks cleanup uncertain", async () => {
  const f = fixture();
  const exchange = f.provider.exchange;
  f.provider.exchange = async (token, code) => ({ ...await exchange(token, code), secret: "" });
  assert.deepEqual(await f.run(), { result: "failed", sessionRevoked: false, cleanupUncertain: true });
  assert.equal(f.calls.exchange, 1);
});

test("exclusive private lock refuses concurrency and contains no data", () => {
  const directory = mkdtempSync(join(tmpdir(), "ej-mobile-lock-"));
  try {
    const release = acquireMobileLock(directory);
    assert.deepEqual(readdirSync(directory), [".ej-mobile-review.lock"]);
    assert.equal(readFileSync(join(directory, ".ej-mobile-review.lock"), "utf8"), "");
    assert.throws(() => acquireMobileLock(directory));
    release();
    assert.deepEqual(readdirSync(directory), []);
    release();
    acquireMobileLock(directory)();
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

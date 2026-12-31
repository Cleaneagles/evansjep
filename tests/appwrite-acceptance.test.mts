import assert from "node:assert/strict";
import { test } from "node:test";
import {
  acceptanceTarget,
  ACCEPTANCE_ENDPOINT,
  ACCEPTANCE_PROJECT,
} from "../lib/appwrite/acceptance.ts";

test("acceptance target is an exact isolated project; default and hosted environments cannot connect", () => {
  const local = {
    EJ_LOCAL_REVIEW: "true",
    EJ_MEMBER_REVIEW: "true",
    EJ_MEMBER_ORIGIN: "http://127.0.0.1:4180",
    EJ_APPWRITE_ACCEPTANCE: "true",
  };
  assert.deepEqual(acceptanceTarget(local), {
    endpoint: ACCEPTANCE_ENDPOINT,
    projectId: ACCEPTANCE_PROJECT,
  });
  assert.notEqual(ACCEPTANCE_PROJECT, "6b227c8b00256d8a12d4");
  for (const variant of [
    {},
    { ...local, EJ_APPWRITE_ACCEPTANCE: "false" },
    { ...local, EJ_MEMBER_REVIEW: "false" },
    { ...local, EJ_LOCAL_REVIEW: "false" },
    { ...local, NETLIFY: "true", CONTEXT: "production" },
    { ...local, VERCEL: "1" },
    { ...local, VERCEL_ENV: "preview" },
    { ...local, EJ_MEMBER_ORIGIN: "https://evansjep.vercel.app" },
  ])
    assert.equal(acceptanceTarget(variant), null);
  assert.equal(acceptanceTarget(local, "public-production"), null);
  assert.equal(acceptanceTarget(local, "hosted-review"), null);
  // Public env overrides cannot redirect scoped sessions or fixture keys.
  assert.deepEqual(
    acceptanceTarget({
      ...local,
      NEXT_PUBLIC_APPWRITE_PROJECT_ID: "6b227c8b00256d8a12d4",
      NEXT_PUBLIC_APPWRITE_ENDPOINT: "https://untrusted.invalid",
    }),
    acceptanceTarget(local),
  );
});

test("unconfigured live harness refuses to start rather than claiming skipped tests passed", async () => {
  const { spawnSync } = await import("node:child_process");
  const result = spawnSync(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/verify-appwrite-live.mjs", "--run"],
    {
      env: { PATH: process.env.PATH, HOME: process.env.HOME, CI: "true" },
      encoding: "utf8",
    },
  );
  assert.equal(result.status, 2);
  assert.match(result.stdout, /No provider calls made/);
  assert.match(result.stdout, /BLOCKED \| Cross-account profile isolation/);
  assert.doesNotMatch(result.stdout, /PASS \|/);
});

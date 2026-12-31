import assert from "node:assert/strict";
import test from "node:test";
import { acceptanceTarget } from "../lib/appwrite/acceptance.ts";
import { reviewOrigin } from "../lib/appwrite/policy.ts";
import { commercialReviewAvailable } from "../lib/commercial-review.ts";
import { contactProviderAccepted } from "../lib/contact-release.ts";

test("public release cannot activate unaccepted contact", () => {
  assert.equal(contactProviderAccepted(), false);
});

test("hosted production denies synthetic project and member review even with requested flags", () => {
  const env = {
    VERCEL: "1",
    VERCEL_ENV: "production",
    EJ_LOCAL_REVIEW: "true",
    EJ_MEMBER_REVIEW: "true",
    EJ_MEMBER_ORIGIN: "http://127.0.0.1:4173",
    EJ_APPWRITE_ACCEPTANCE: "true",
    EJ_WORKSPACE_REVIEW: "true",
  };
  const { VERCEL: _vercel, VERCEL_ENV: _vercelEnv, ...runtime } = env;
  for (const variant of [
    env,
    { ...runtime, NETLIFY: "true", CONTEXT: "production", EJ_NETLIFY_RELEASE: "production" },
    { ...runtime, NETLIFY: "true", CONTEXT: "deploy-preview" },
  ]) {
    assert.equal(reviewOrigin(variant), null);
    assert.equal(acceptanceTarget(variant), null);
    assert.equal(commercialReviewAvailable(variant), false);
  }
  // Netlify functions may not receive the build markers.
  assert.equal(reviewOrigin(runtime, "public-production"), null);
  assert.equal(acceptanceTarget(runtime, "public-production"), null);
  assert.equal(commercialReviewAvailable(runtime, "public-production"), false);
});

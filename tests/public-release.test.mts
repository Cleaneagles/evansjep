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
    EJ_MEMBER_REVIEW: "true",
    EJ_MEMBER_ORIGIN: "http://127.0.0.1:4173",
    EJ_APPWRITE_ACCEPTANCE: "true",
    EJ_WORKSPACE_REVIEW: "true",
  };
  assert.equal(reviewOrigin(env), null);
  assert.equal(acceptanceTarget(env), null);
  assert.equal(commercialReviewAvailable(env), false);
});

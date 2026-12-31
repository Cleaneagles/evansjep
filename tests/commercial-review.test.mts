import assert from "node:assert/strict";
import { test } from "node:test";
import { commercialReviewAvailable } from "../lib/commercial-review.ts";

test("sample workspace requires explicit local build and runtime authority", () => {
  const local = { EJ_LOCAL_REVIEW: "true" };
  assert.equal(commercialReviewAvailable({}), false);
  assert.equal(commercialReviewAvailable(local), true);
  for (const deployed of [
    { VERCEL: "1", VERCEL_ENV: "preview" },
    { VERCEL: "1", VERCEL_ENV: "production" },
    { VERCEL_ENV: "production" },
    { VERCEL: "1" },
    { VERCEL_ENV: "custom" },
    { NETLIFY: "true", CONTEXT: "deploy-preview" },
    { NETLIFY: "true", CONTEXT: "production", EJ_NETLIFY_RELEASE: "production" },
    { DEPLOY_ID: "synthetic" },
    { CONTEXT: "branch-deploy" },
  ]) assert.equal(commercialReviewAvailable({ ...local, ...deployed }), false);
  for (const context of ["public-production", "hosted-review", "unclassified"])
    assert.equal(commercialReviewAvailable(local, context), false);
  assert.equal(commercialReviewAvailable({}, "local-review"), false);
});

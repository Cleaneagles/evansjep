import assert from "node:assert/strict";
import { test } from "node:test";
import { commercialReviewAvailable } from "../lib/commercial-review.ts";

test("sample workspace is available in preview or local review, not production or unknown hosted environments", () => {
  assert.equal(commercialReviewAvailable({}), true);
  assert.equal(commercialReviewAvailable({ VERCEL: "1", VERCEL_ENV: "preview" }), true);
  assert.equal(commercialReviewAvailable({ VERCEL: "1", VERCEL_ENV: "production" }), false);
  assert.equal(commercialReviewAvailable({ VERCEL_ENV: "production" }), false);
  assert.equal(commercialReviewAvailable({ VERCEL: "1" }), false);
  assert.equal(commercialReviewAvailable({ VERCEL_ENV: "custom" }), false);
});

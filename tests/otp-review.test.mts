import assert from "node:assert/strict";
import { test } from "node:test";
import { otpIdentity } from "../lib/appwrite/otp-review.ts";
const env = {
  EJ_MEMBER_REVIEW: "true", EJ_APPWRITE_ACCEPTANCE: "true", EJ_OTP_REVIEW: "true",
  EJ_MEMBER_ORIGIN: "http://127.0.0.1:3000",
  APPWRITE_OTP_DIRECTORY_READ_KEY: "test-read", APPWRITE_SESSION_KEY: "test-session",
  EJ_COMMERCIAL_OPERATOR: "operator", EJ_COMMERCIAL_FOUNDER: "founder",
  EJ_COMMERCIAL_SCHOOL: "school", EJ_COMMERCIAL_COMMUNITY: "community",
  EJ_OTP_OPERATOR_EMAIL: "fixture+operator@gmail.com", EJ_OTP_FOUNDER_EMAIL: "fixture+founder@gmail.com",
  EJ_OTP_SCHOOL_EMAIL: "fixture+school@gmail.com", EJ_OTP_COMMUNITY_EMAIL: "fixture+community@gmail.com",
};
test("OTP identity is server selected and local only", () => {
  assert.equal(otpIdentity(env, "school")?.userId, "school");
  assert.equal(otpIdentity(env, "unknown"), null);
  for (const change of [
    { VERCEL: "1" }, { VERCEL_ENV: "preview" }, { EJ_OTP_REVIEW: "false" },
    { EJ_MEMBER_ORIGIN: "https://example.com" }, { EJ_APPWRITE_ACCEPTANCE: "false" },
    { EJ_COMMERCIAL_SCHOOL: "operator" }, { EJ_OTP_SCHOOL_EMAIL: "" },
    { EJ_OTP_SCHOOL_EMAIL: env.EJ_OTP_OPERATOR_EMAIL },
    { EJ_OTP_SCHOOL_EMAIL: "different+school@gmail.com" }, { EJ_OTP_SCHOOL_EMAIL: "fixture@gmail.com" },
    { APPWRITE_OTP_DIRECTORY_READ_KEY: "" }, { APPWRITE_OTP_DIRECTORY_READ_KEY: "test-session" },
    { APPWRITE_SESSION_KEY: "" },
  ]) assert.equal(otpIdentity({ ...env, ...change }, "operator"), null);
});

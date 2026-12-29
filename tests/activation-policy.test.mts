import assert from "node:assert/strict";
import { test } from "node:test";
import { activationAlias, activationEnabled, activationRoles, allowedActivationEmail, validOtp } from "../lib/appwrite/activation-policy.ts";

test("only four exact synthetic aliases are eligible", () => {
  assert.equal(new Set(activationRoles.map(activationAlias)).size, 4);
  for (const role of activationRoles) assert.equal(allowedActivationEmail(activationAlias(role)), true);
  for (const email of ["realevansjep@gmail.com", "realevansjep+ej-admin@gmail.com",
    "realevansjep+ej-operator@gmail.com.evil", "Realevansjep+ej-operator@gmail.com",
    "realevansjep+ej-operator@gmail.com ", null, 4]) {
    assert.equal(allowedActivationEmail(email), false);
  }
});
test("hosted, canonical and unapproved environments fail closed", () => {
  const env = { EJ_MEMBER_REVIEW: "true", EJ_APPWRITE_ACCEPTANCE: "true",
    EJ_ACTIVATION_REVIEW: "true", EJ_MEMBER_ORIGIN: "http://127.0.0.1:3000" };
  assert.equal(activationEnabled(env), true);
  for (const change of [{ VERCEL: "1" }, { VERCEL_ENV: "preview" },
    { VERCEL_ENV: "production" }, { EJ_APPWRITE_ACCEPTANCE: "false" },
    { EJ_MEMBER_REVIEW: "false" }, { EJ_ACTIVATION_REVIEW: "false" },
    { EJ_MEMBER_ORIGIN: "https://evansjep.vercel.app" },
    { EJ_MEMBER_ORIGIN: "http://127.0.0.1.evil:3000" }]) {
    assert.equal(activationEnabled({ ...env, ...change }), false);
  }
});
test("OTP input is bounded and numeric", () => {
  assert.equal(validOtp("012345"), true);
  for (const value of ["12345", "1234567", "12345a", "１２３４５６", 123456, null, "123456\n"]) {
    assert.equal(validOtp(value), false);
  }
});

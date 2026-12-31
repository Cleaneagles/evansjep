import assert from "node:assert/strict";
import { test } from "node:test";
import { authInput, profileInput } from "../lib/appwrite/input.ts";
import {
  authorizedFile,
  isVerifiedMember,
  localOrigin,
  reviewOrigin,
  sameOrigin,
  validId,
} from "../lib/appwrite/policy.ts";

const user = { $id: "member-a", status: true, emailVerification: true };
const grant = { user_id: user.$id, publication_id: "book-a", status: "active" };
const book = { $id: "book-a", status: "approved", format: "pdf", private_file_id: "file-a" };

test("review gate requires explicit loopback and rejects hosted/disabled environments", () => {
  const env = { EJ_LOCAL_REVIEW: "true", EJ_MEMBER_REVIEW: "true", EJ_MEMBER_ORIGIN: "http://127.0.0.1:3000" };
  assert.equal(reviewOrigin(env), env.EJ_MEMBER_ORIGIN);
  assert.equal(reviewOrigin({}), null);
  assert.equal(reviewOrigin({ ...env, EJ_LOCAL_REVIEW: "false" }), null);
  assert.equal(reviewOrigin({ ...env, NETLIFY: "true", CONTEXT: "deploy-preview" }), null);
  assert.equal(reviewOrigin(env, "public-production"), null);
  assert.equal(reviewOrigin(env, "hosted-review"), null);
  assert.equal(reviewOrigin(env, "unclassified"), null);
  assert.equal(reviewOrigin({ ...env, VERCEL: "1" }), null);
  assert.equal(reviewOrigin({ ...env, VERCEL_ENV: "preview" }), null);
  assert.equal(reviewOrigin({ ...env, EJ_MEMBER_ORIGIN: "https://evansjep.vercel.app" }), null);
  for (const value of [
    "http://localhost.evil.test",
    "http://localhost:3000/path",
    "http://user@localhost",
    "http://localhost?x=1",
    "http://127.1:3000",
  ])
    assert.equal(localOrigin(value), null);
});

test("mutations require exact origin; cross-site and missing origin denied", () => {
  const origin = "http://127.0.0.1:3000";
  assert.equal(sameOrigin(origin, origin, "same-origin"), true);
  assert.equal(sameOrigin(origin, origin, "cross-site"), false);
  assert.equal(sameOrigin(null, origin, null), false);
  assert.equal(sameOrigin("http://localhost:3000", origin, "same-site"), false);
});

test("download policy grants only approved files to the verified purchaser", () => {
  assert.equal(authorizedFile(user, book.$id, grant, book), "file-a");
  assert.equal(authorizedFile({ ...user, $id: "member-b" }, book.$id, grant, book), null);
  assert.equal(authorizedFile(null, book.$id, grant, book), null);
  assert.equal(authorizedFile({ ...user, emailVerification: false }, book.$id, grant, book), null);
  assert.equal(authorizedFile({ ...user, status: false }, book.$id, grant, book), null);
  assert.equal(authorizedFile(user, book.$id, null, book), null);
  assert.equal(authorizedFile(user, book.$id, { ...grant, status: "revoked" }, book), null);
  assert.equal(authorizedFile(user, book.$id, { ...grant, publication_id: "other" }, book), null);
  assert.equal(authorizedFile(user, book.$id, grant, { ...book, status: "draft" }), null);
  assert.equal(authorizedFile(user, book.$id, grant, { ...book, $id: "other" }), null);
  assert.equal(authorizedFile(user, book.$id, grant, { ...book, format: "html" }), null);
  assert.equal(authorizedFile(user, book.$id, grant, { ...book, private_file_id: "../other" }), null);
  assert.equal(authorizedFile(user, book.$id, grant, { ...book, private_file_id: null }), null);
  assert.equal(authorizedFile(user, book.$id, grant, null), null);
});

test("server-owned fields and unexpected action data cannot be supplied", () => {
  assert.equal(
    authInput.safeParse({
      action: "login",
      email: "test@example.invalid",
      password: "synthetic",
      role: "admin",
    }).success,
    false,
  );
  assert.equal(
    authInput.safeParse({
      action: "signup",
      email: "test@example.invalid",
      password: "short",
      name: "Synthetic",
    }).success,
    false,
  );
  assert.equal(authInput.safeParse({ action: "entitlement", publicationId: "book-a" }).success, false);
  assert.equal(
    profileInput.safeParse({ displayName: "Synthetic", bio: "", user_id: "member-b" }).success,
    false,
  );
  assert.equal(
    profileInput.safeParse({ displayName: "Synthetic", bio: "", visibility: "public" }).success,
    false,
  );
  assert.equal(profileInput.safeParse({ displayName: "Synthetic", bio: "" }).success, true);
  assert.equal(isVerifiedMember({ ...user, $id: "../admin" }), false);
  assert.equal(validId("a".repeat(37)), false);
  assert.equal(validId("a".repeat(36)), true);
});

// Uses the exact lockfile runtime with a network-denying Undici dispatcher.
// The transport intercepts all requests, including unexpected requests.
import assert from "node:assert/strict";
import { test } from "node:test";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import { mobileProvider } from "../scripts/mobile-acceptance/provider.ts";
import { ACCEPTANCE_ENDPOINT, ACCEPTANCE_PROJECT } from "../lib/appwrite/acceptance.ts";

test("pinned SDK adapter uses only acceptance and separated credential authorities", async () => {
  const previous = getGlobalDispatcher();
  const mock = new MockAgent();
  mock.disableNetConnect();
  setGlobalDispatcher(mock);
  try {
    const origin = new URL(ACCEPTANCE_ENDPOINT).origin;
    const pool = mock.get(origin);
    const directoryKey = "synthetic-directory";
    const sessionKey = "synthetic-exchange";
    const sessionSecret = "synthetic-member-session";
    const identity = { userId: "fixture-op", email: "fixture+operator@gmail.com", role: "operator" as const };
    const member = { $id: identity.userId, email: identity.email, status: true, name: "EJ Synthetic Operator",
      emailVerification: false, mfa: false };
    const session = { $id: "fixture-session-id", userId: identity.userId, secret: sessionSecret, current: true,
      expire: "2099-01-01T00:00:00.000Z" };
    const token = { $id: "fixture-token", userId: identity.userId, secret: "" };
    const headersFor = (key = "", secret = "") => (headers: Record<string, string>) =>
      headers["x-appwrite-project"] === ACCEPTANCE_PROJECT &&
      (headers["x-appwrite-key"] || "") === key &&
      (headers["x-appwrite-session"] || "") === secret;
    const memberHeaders = headersFor("", sessionSecret);
    const json = { headers: { "content-type": "application/json" } };
    pool.intercept({ path: "/v1/users/fixture-op", method: "GET",
      headers: headersFor(directoryKey) }).reply(200, member, json);
    pool.intercept({ path: "/v1/account/tokens/email", method: "POST",
      headers: headersFor(), body: body => {
        const data = JSON.parse(body);
        return data.userId === identity.userId && data.email === identity.email;
      } }).reply(201, token, json);
    pool.intercept({ path: "/v1/account/sessions/token", method: "POST",
      headers: headersFor(sessionKey), body: body => {
        const data = JSON.parse(body);
        return data.tokenId === token.$id && data.secret === "012345" && !("userId" in data);
      } }).reply(201, session, json);
    pool.intercept({ path: "/v1/account", method: "GET",
      headers: memberHeaders }).reply(200, member, json);
    pool.intercept({ path: "/v1/account/sessions/current", method: "GET",
      headers: memberHeaders }).reply(200, session, json);
    pool.intercept({ path: "/v1/account/verifications/email/otp", method: "POST",
      headers: memberHeaders }).reply(201, token, json);
    pool.intercept({ path: "/v1/account/verifications/email/otp", method: "PUT",
      headers: memberHeaders, body: body => {
        const data = JSON.parse(body);
        return data.userId === identity.userId && data.secret === "654321";
      } }).reply(200, token, json);
    pool.intercept({ path: "/v1/account/sessions/current", method: "DELETE",
      headers: memberHeaders }).reply(204, "");
    const p = mobileProvider(directoryKey, sessionKey);
    assert.equal((await p.directory(identity.userId)).$id, identity.userId);
    const issued = await p.issue(identity);
    assert.equal(issued.$id, token.$id);
    const exchanged = await p.exchange(issued.$id, "012345");
    assert.equal(exchanged.userId, identity.userId);
    assert.equal((await p.member(exchanged.secret)).$id, identity.userId);
    assert.equal((await p.currentSession(exchanged.secret)).current, true);
    assert.equal((await p.requestVerification(exchanged.secret)).userId, identity.userId);
    await p.confirmVerification(exchanged.secret, identity.userId, "654321");
    await p.discard(exchanged);
    mock.assertNoPendingInterceptors();
  } finally {
    setGlobalDispatcher(previous);
    await mock.close();
  }
});

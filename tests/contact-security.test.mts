import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { contactRateLimitConfigured, reserveContactQuota } = require("../lib/contact-rate-limit.js");
const { validateContactPayload, readContactBody } = require("../lib/contact.js");

const env = {
  VERCEL: "1", VERCEL_ENV: "production",
  CONTACT_RATE_LIMIT_URL: "https://contact-test.upstash.io/",
  CONTACT_RATE_LIMIT_TOKEN: "fictional-test-token",
  CONTACT_RATE_LIMIT_HMAC_KEY: "00".repeat(32),
};
const valid = { email: "person@example.com", message: "A fictional enquiry for testing." };
const req = (ip = "192.0.2.1") => new Request("https://example.com/api/contact", {
  headers: { "x-vercel-forwarded-for": ip },
});
const echo = (value: unknown) => async () => Response.json(value);

test("requires explicit production configuration and rejects unsafe URL or key", () => {
  assert.equal(contactRateLimitConfigured(env), true);
  for (const overrides of [
    { VERCEL_ENV: "preview" }, { VERCEL: "" }, { CONTACT_RATE_LIMIT_TOKEN: "" },
    { CONTACT_RATE_LIMIT_URL: "https://example.com" },
    { CONTACT_RATE_LIMIT_URL: "https://a.upstash.io@evil.test/" },
    { CONTACT_RATE_LIMIT_URL: "http://contact-test.upstash.io/" },
    { CONTACT_RATE_LIMIT_URL: "https://contact-test.upstash.io/path" },
    { CONTACT_RATE_LIMIT_HMAC_KEY: "short" },
  ]) assert.equal(contactRateLimitConfigured({ ...env, ...overrides }), false);
});
test("reserves in one atomic command, uses bounded private pseudonyms and a strict destination", async () => {
  let first: string[] = [];
  const send = async (url: string, init: RequestInit) => {
    assert.equal(url, env.CONTACT_RATE_LIMIT_URL);
    assert.equal(init.redirect, "error");
    assert.equal(init.method, "POST");
    assert.equal(init.cache, "no-store");
    assert.ok(init.signal);
    const command = JSON.parse(String(init.body)) as string[];
    assert.equal(command[0], "EVAL");
    assert.equal(command[2], "3");
    assert.deepEqual(command.slice(-4), ["100", "5", "3", "600"]);
    assert.equal(command[3], "ej:contact:v1:global");
    assert.match(command[4], /^ej:contact:v1:ip:[a-f0-9]{64}$/u);
    assert.match(command[5], /^ej:contact:v1:email:[a-f0-9]{64}$/u);
    assert.ok(!String(init.body).includes(valid.email));
    assert.ok(!String(init.body).includes("192.0.2.1"));
    if (first.length) assert.deepEqual(command, first);
    first = command;
    return Response.json({ result: 1 });
  };
  assert.equal(await reserveContactQuota(req(), valid.email, env, send), "allowed");
  assert.equal(await reserveContactQuota(req(), valid.email.toUpperCase(), env, send), "allowed");
});
test("fails closed on missing or malformed trusted IP without contacting provider", async () => {
  const never = async () => { assert.fail("provider must not be called"); };
  for (const ip of ["", "bad", "192.0.2.1, 192.0.2.2", "fe80::1%eth0"]) {
    assert.equal(await reserveContactQuota(req(ip), valid.email, env, never), "unavailable");
  }
  const spoof = new Request("https://example.com/api/contact", { headers: { "x-forwarded-for": "192.0.2.1" } });
  assert.equal(await reserveContactQuota(spoof, valid.email, env, never), "unavailable");
});
test("only numeric 1 authorizes a write; denial and failure are distinct", async () => {
  assert.equal(await reserveContactQuota(req(), valid.email, env, echo({ result: 0 })), "limited");
  for (const payload of [{}, { result: "1" }, { result: 2 }, { error: "failure", result: 1 }, null]) {
    assert.equal(await reserveContactQuota(req(), valid.email, env, echo(payload)), "unavailable");
  }
  assert.equal(await reserveContactQuota(req(), valid.email, env, async () => new Response("", { status: 503 })), "unavailable");
  assert.equal(await reserveContactQuota(req(), valid.email, env, async () => { throw new Error("network"); }), "unavailable");
});
test("canonical IPv6 forms use the same quota key", async () => {
  const keys: string[] = [];
  const send = async (_url: string, init: RequestInit) => {
    keys.push(JSON.parse(String(init.body))[4]);
    return Response.json({ result: 1 });
  };
  for (const ip of ["2001:db8::1", "2001:0db8:0000:0000:0000:0000:0000:0001"]) {
    assert.equal(await reserveContactQuota(req(ip), valid.email, env, send), "allowed");
  }
  assert.equal(keys[0], keys[1]);
});
test("accepts normal payloads and rejects honeypot, extra fields, wrong shape and lengths", () => {
  assert.equal(validateContactPayload({ ...valid, website: "" }).valid, true);
  assert.equal(validateContactPayload(valid).valid, true);
  for (const payload of [null, [], "text", { ...valid, website: "https://spam.example" },
    { ...valid, website: null }, { ...valid, role: "admin" }, { ...valid, message: "short" }, { ...valid, message: "NUL\u0000 in a message." }, { ...valid, email: "x\u0000@example.test" },
    { ...valid, message: "a".repeat(4001) }, { ...valid, email: "bad" }]) {
    assert.equal(validateContactPayload(payload).valid, false);
  }
});
test("rejects incorrect media, malformed JSON, oversized body and invalid UTF-8", async () => {
  const make = (body: BodyInit, contentType = "application/json") =>
    new Request("https://example.com/api/contact", { method: "POST", body, headers: { "content-type": contentType } });
  assert.equal((await readContactBody(make("{}","text/plain"))).status, 415);
  assert.equal((await readContactBody(make("{"))).status, 400);
  assert.equal((await readContactBody(make("a".repeat(24577)))).status, 413);
  assert.equal((await readContactBody(make(new Uint8Array([0xc3, 0x28])))).status, 400);
  assert.equal((await readContactBody(make(JSON.stringify(valid)))).status, 200);
});

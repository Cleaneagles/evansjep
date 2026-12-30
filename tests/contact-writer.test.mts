import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { contactWriterConfigured, validContactRequestId, contactFingerprints, writeContact } = require("../lib/contact-writer.js");

const id = "a2eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
const env = {
  CONTACT_WRITER_PROJECT_REF: "abcdefghijklmnopqrst",
  CONTACT_WRITER_PUBLISHABLE_KEY: "sb_publishable_fixture",
  CONTACT_WRITER_USER_ID: "b2eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
  CONTACT_WRITER_EMAIL: "writer@example.test",
  CONTACT_WRITER_PASSWORD: "fictional ".repeat(4),
  CONTACT_IDEMPOTENCY_HMAC_KEY: "11".repeat(32),
  CONTACT_RATE_LIMIT_HMAC_KEY: "22".repeat(32),
};
const email = "visitor@example.test";
const body = "Fictional project enquiry for acceptance.";

test("writer configuration rejects public legacy fallback, shared keys, missing or malformed identity", () => {
  assert.equal(contactWriterConfigured(env), true);
  for (const override of [
    { CONTACT_WRITER_PROJECT_REF: "https://other.example" },
    { CONTACT_WRITER_PUBLISHABLE_KEY: "sb_secret_fixture" },
    { CONTACT_WRITER_PUBLISHABLE_KEY: "" },
    { CONTACT_WRITER_USER_ID: "someone" },
    { CONTACT_WRITER_PASSWORD: "short" },
    { CONTACT_IDEMPOTENCY_HMAC_KEY: "" },
    { CONTACT_IDEMPOTENCY_HMAC_KEY: env.CONTACT_RATE_LIMIT_HMAC_KEY },
  ]) assert.equal(contactWriterConfigured({ ...env, ...override }), false);
  assert.equal(contactWriterConfigured({ NEXT_PUBLIC_SUPABASE_URL: "https://example.com", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon" }), false);
});
test("UUIDv4 required; pseudonymous request and payload fingerprints are domain-separated and reproducible", () => {
  assert.equal(validContactRequestId(id), true);
  for (const invalid of [undefined, "", "a2eebc99-9c0b-1ef8-bb6d-6bb9bd380a11", id + ",other"]) assert.equal(validContactRequestId(invalid), false);
  const keys = contactFingerprints(id, email, body, env.CONTACT_IDEMPOTENCY_HMAC_KEY);
  assert.deepEqual(contactFingerprints(id.toUpperCase(), email, body, env.CONTACT_IDEMPOTENCY_HMAC_KEY), keys);
  const changed = contactFingerprints(id, email, body + " changed", env.CONTACT_IDEMPOTENCY_HMAC_KEY);
  assert.equal(changed.requestKey, keys.requestKey);
  assert.notEqual(changed.payloadKey, keys.payloadKey);
  assert.match(keys.requestKey, /^[a-f0-9]{64}$/u);
  assert.match(keys.payloadKey, /^[a-f0-9]{64}$/u);
  assert.notEqual(keys.requestKey, keys.payloadKey);
});
function fixture(outcome: unknown = "accepted", user = env.CONTACT_WRITER_USER_ID) {
  let rpcCalls = 0;
  const client = {
    auth: { signInWithPassword: async (credentials: unknown) => {
      assert.deepEqual(credentials, { email: env.CONTACT_WRITER_EMAIL, password: env.CONTACT_WRITER_PASSWORD });
      return { data: { session: { access_token: "fictional" }, user: { id: user } }, error: null };
    } },
    rpc: async (name: string, args: Record<string, string>) => {
      rpcCalls += 1;
      assert.equal(name, "ej_submit_contact_v1");
      assert.deepEqual(Object.keys(args).sort(), ["p_email", "p_message", "p_payload_key", "p_request_key"]);
      assert.equal(args.p_email, email);
      assert.equal(args.p_message, body);
      const keys = contactFingerprints(id, email, body, env.CONTACT_IDEMPOTENCY_HMAC_KEY);
      assert.equal(args.p_request_key, keys.requestKey);
      assert.equal(args.p_payload_key, keys.payloadKey);
      return { data: outcome, error: null };
    },
  };
  return { client, count: () => rpcCalls };
}
test("only the pinned authenticated server writer may call the RPC", async () => {
  const good = fixture();
  assert.equal(await writeContact(good.client, id, email, body, env), "accepted");
  assert.equal(good.count(), 1);
  const wrong = fixture("accepted", "other-writer");
  assert.equal(await writeContact(wrong.client, id, email, body, env), "unavailable");
  assert.equal(wrong.count(), 0);
});
test("conflict is distinct from acceptance; unexpected results and failures close the gate", async () => {
  for (const [outcome, expected] of [["accepted", "accepted"], ["conflict", "conflict"], [true, "unavailable"], [null, "unavailable"], ["unexpected", "unavailable"]]) {
    assert.equal(await writeContact(fixture(outcome).client, id, email, body, env), expected);
  }
  const wrong = fixture();
  assert.equal(await writeContact(wrong.client, "invalid", email, body, env), "unavailable");
  assert.equal(wrong.count(), 0);
  const failure = fixture();
  failure.client.rpc = async () => { throw new Error("provider unavailable"); };
  assert.equal(await writeContact(failure.client, id, email, body, env), "unavailable");
});

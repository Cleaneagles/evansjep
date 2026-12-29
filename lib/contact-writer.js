const { createHmac } = require("node:crypto");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

function contactWriterConfigured(env = process.env) {
  return Boolean(
    env.CONTACT_WRITER_PROJECT_REF && /^[a-z0-9]{20}$/u.test(env.CONTACT_WRITER_PROJECT_REF) &&
    env.CONTACT_WRITER_PUBLISHABLE_KEY && /^sb_publishable_[A-Za-z0-9_-]+$/u.test(env.CONTACT_WRITER_PUBLISHABLE_KEY) &&
    env.CONTACT_WRITER_USER_ID && UUID.test(env.CONTACT_WRITER_USER_ID) &&
    env.CONTACT_WRITER_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(env.CONTACT_WRITER_EMAIL) &&
    env.CONTACT_WRITER_PASSWORD && env.CONTACT_WRITER_PASSWORD.length >= 32 &&
    env.CONTACT_IDEMPOTENCY_HMAC_KEY && /^[a-f0-9]{64}$/iu.test(env.CONTACT_IDEMPOTENCY_HMAC_KEY) &&
    env.CONTACT_RATE_LIMIT_HMAC_KEY && env.CONTACT_IDEMPOTENCY_HMAC_KEY.toLowerCase() !== env.CONTACT_RATE_LIMIT_HMAC_KEY.toLowerCase()
  );
}

function validContactRequestId(value) {
  return typeof value === "string" && UUID_V4.test(value);
}

function contactFingerprints(id, email, message, key) {
  const digest = (data) => createHmac("sha256", Buffer.from(key, "hex")).update(data).digest("hex");
  return {
    requestKey: digest(JSON.stringify(["ej-contact-request-v1", id.toLowerCase()])),
    payloadKey: digest(JSON.stringify(["ej-contact-payload-v1", email, message])),
  };
}

// Each client is created server-side for a single request. Never persist the Auth session.
async function writeContact(client, id, email, message, env = process.env) {
  if (!contactWriterConfigured(env) || !validContactRequestId(id)) return "unavailable";
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: env.CONTACT_WRITER_EMAIL,
      password: env.CONTACT_WRITER_PASSWORD,
    });
    if (error || !data?.session?.access_token || data.user?.id !== env.CONTACT_WRITER_USER_ID.toLowerCase()) {
      return "unavailable";
    }
    const keys = contactFingerprints(id, email, message, env.CONTACT_IDEMPOTENCY_HMAC_KEY);
    const result = await client.rpc("ej_submit_contact_v1", {
      p_request_key: keys.requestKey,
      p_payload_key: keys.payloadKey,
      p_email: email,
      p_message: message,
    });
    if (result.error || !["accepted", "conflict"].includes(result.data)) return "unavailable";
    return result.data;
  } catch {
    return "unavailable";
  }
}

module.exports = { contactWriterConfigured, validContactRequestId, contactFingerprints, writeContact };

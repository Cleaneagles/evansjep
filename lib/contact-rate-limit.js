const { createHmac } = require("node:crypto");
const { isIP } = require("node:net");

// One atomic reservation in a shared Redis store; never use process-local counters.
const WINDOW = 600;
const LIMITS = [100, 5, 3];
const RESERVE = `
for i = 1, #KEYS do
  local value = tonumber(redis.call("GET", KEYS[i]) or "0")
  if value >= tonumber(ARGV[i]) then return 0 end
end
for i = 1, #KEYS do
  local value = redis.call("INCR", KEYS[i])
  if value == 1 then redis.call("EXPIRE", KEYS[i], ARGV[#KEYS + 1]) end
end
return 1
`;

function contactRateLimitConfigured(env = process.env) {
  const { CONTACT_RATE_LIMIT_URL: url, CONTACT_RATE_LIMIT_TOKEN: token, CONTACT_RATE_LIMIT_HMAC_KEY: key } = env;
  if (env.VERCEL !== "1" || env.VERCEL_ENV !== "production" || !url || !token || !key) return false;
  if (!/^[0-9a-f]{64}$/iu.test(key)) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(".upstash.io") &&
      !parsed.username && !parsed.password && !parsed.port && parsed.pathname === "/" &&
      !parsed.search && !parsed.hash;
  } catch {
    return false;
  }
}

function digest(secret, type, value) {
  return createHmac("sha256", Buffer.from(secret, "hex")).update(type + ":" + value).digest("hex");
}

async function reserveContactQuota(request, email, env = process.env, send = globalThis.fetch) {
  if (!contactRateLimitConfigured(env)) return "unavailable";
  // Only the Vercel-managed IP header is eligible. Do not trust arbitrary forwarded headers.
  const address = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
  const version = isIP(address);
  if (!version || address.includes("%")) return "unavailable";
  // Canonicalize IPv6 representations to avoid trivial textual aliasing.
  const ip = version === 6 ? new URL("http://[" + address + "]/").hostname : address;
  const secret = env.CONTACT_RATE_LIMIT_HMAC_KEY;
  const keys = [
    "ej:contact:v1:global",
    "ej:contact:v1:ip:" + digest(secret, "ip", ip),
    "ej:contact:v1:email:" + digest(secret, "email", email.toLowerCase()),
  ];
  try {
    const response = await send(env.CONTACT_RATE_LIMIT_URL, {
      method: "POST",
      headers: { Authorization: "Bearer " + env.CONTACT_RATE_LIMIT_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", RESERVE, "3", ...keys, ...LIMITS.map(String), String(WINDOW)]),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) return "unavailable";
    const result = await response.json();
    if (result?.error || (result?.result !== 0 && result?.result !== 1)) return "unavailable";
    return result.result === 1 ? "allowed" : "limited";
  } catch {
    return "unavailable";
  }
}

module.exports = { contactRateLimitConfigured, reserveContactQuota };

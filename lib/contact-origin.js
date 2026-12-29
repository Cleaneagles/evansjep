// Origin checks are a defense in depth, not a substitute for deployment-level rate limits.
function contactOriginAllowed(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser clients may omit Origin; apply abuse controls separately.
  try {
    const source = new URL(origin);
    const target = new URL(request.url);
    if (source.origin !== origin || !["https:", "http:"].includes(source.protocol)) return false;
    if (source.origin === target.origin) return true;
    // Trusted proxy host is authoritative only when configured explicitly.
    const canonical = process.env.CONTACT_ALLOWED_ORIGIN;
    return Boolean(canonical && source.origin === new URL(canonical).origin);
  } catch { return false; }
}
module.exports = { contactOriginAllowed };

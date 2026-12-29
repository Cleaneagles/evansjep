const MAX_CONTACT_BYTES = 24_576;

function validateContactPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { valid: false, error: "Submit a valid message." };
  }
  if (Object.keys(payload).some((key) => !["email", "message", "website"].includes(key)) ||
      (Object.hasOwn(payload, "website") && (typeof payload.website !== "string" || payload.website.length !== 0))) {
    return { valid: false, error: "Submit a valid message." };
  }
  const email = typeof payload?.email === "string" ? payload.email.trim() : "";
  const message = typeof payload?.message === "string" ? payload.message.trim() : "";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

  if (email.includes("\u0000") || email.length > 254 || !emailPattern.test(email)) {
    return { valid: false, error: "Please provide a valid email address." };
  }
  if (message.includes("\u0000") || message.length < 10 || message.length > 4000) {
    return { valid: false, error: "Please enter a message between 10 and 4,000 characters." };
  }

  return { valid: true, email, message };
}

async function readContactBody(request) {
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json" || !request.body) return { status: 415 };
  if (Number(request.headers.get("content-length")) > MAX_CONTACT_BYTES) return { status: 413 };

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_CONTACT_BYTES) {
        await reader.cancel().catch(() => {});
        return { status: 413 };
      }
      body += decoder.decode(value, { stream: true });
    }
    return { status: 200, data: JSON.parse(body + decoder.decode()) };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
}

module.exports = { validateContactPayload, readContactBody };

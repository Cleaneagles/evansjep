import "server-only";
import { NextResponse } from "next/server";
import { sameOrigin } from "./policy";
import { configuredOrigin } from "./server";

const noStore = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
export function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: noStore });
}

export function gate(request: Request, mutation = false) {
  const origin = configuredOrigin();
  if (!origin) return reply({ error: "Member services are not available." }, 503);
  if (
    // Next may normalize its internal Request URL to localhost. Match the actual
    // HTTP Host against the configured loopback authority; do not trust forwarded headers.
    request.headers.get("host") !== new URL(origin).host ||
    (mutation &&
      !sameOrigin(request.headers.get("origin"), origin, request.headers.get("sec-fetch-site")))
  ) {
    return reply({ error: "Request denied." }, 403);
  }
  return null;
}

export async function readJson(request: Request, maxBytes = 8192): Promise<unknown> {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" ||
    !request.body ||
    Number(request.headers.get("content-length")) > maxBytes
  )
    throw new Error("Invalid body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new Error("Invalid body");
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

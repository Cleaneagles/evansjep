import "server-only";
import { headers } from "next/headers";
import { configuredOrigin, editorialAvailable } from "./server";
import { appwriteEditorial } from "./editorial-store";
import { readingSnapshot } from "../editorial-distribution";

// Null is unavailable, not an empty catalogue. Never cache private provider rows or
// use canonical project credentials to power preview routes.
export async function readEditorial() {
  const host = (await headers()).get("host");
  const origin = configuredOrigin();
  if (!origin || !editorialAvailable() || host !== new URL(origin).host) return null;
  try {
    return readingSnapshot(await appwriteEditorial().list());
  } catch {
    return null;
  }
}

import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import source from "../content/books.json";
import { publicBooks } from "./book-catalogue";
export function books() {
  const approved = publicBooks(source);
  for (const b of approved) {
    if (b.cover && !existsSync(join(process.cwd(), "public", b.cover)))
      throw new Error("Approved cover unavailable");
    for (const e of b.editions)
      if (e.access === "free" && !existsSync(join(process.cwd(), "public", e.file)))
        throw new Error("Approved free edition unavailable");
  }
  return approved;
}

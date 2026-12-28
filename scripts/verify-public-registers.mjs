import { readFileSync } from "node:fs";
import { verifyPublicRegisters } from "../lib/public-register-preflight.ts";

try {
  const publications = JSON.parse(readFileSync(new URL("../content/publications.json", import.meta.url), "utf8"));
  const books = JSON.parse(readFileSync(new URL("../content/books.json", import.meta.url), "utf8"));
  const result = verifyPublicRegisters(publications, books);
  console.log(`Public register preflight passed: ${result.publications} writings, ${result.books} books.`);
} catch {
  // Do not echo potentially unpublished manuscript content or schema values into build logs.
  console.error("Public register preflight failed. Review eligibility and schema locally before committing.");
  process.exitCode = 1;
}

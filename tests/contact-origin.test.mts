import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { contactOriginAllowed } = require("../lib/contact-origin.js");
function request(origin?: string, site?: string) {
  const headers = new Headers();
  if (origin !== undefined) headers.set("origin", origin);
  if (site !== undefined) headers.set("sec-fetch-site", site);
  return new Request("https://evansjep.example/api/contact", { headers });
}
test("accepts same-origin browser correspondence", () => {
  assert.equal(contactOriginAllowed(request("https://evansjep.example", "same-origin")), true);
});
test("rejects cross-origin browser requests and spoofed same-origin metadata", () => {
  assert.equal(contactOriginAllowed(request("https://attacker.example", "cross-site")), false);
  assert.equal(contactOriginAllowed(request("https://attacker.example", "same-origin")), false);
  assert.equal(contactOriginAllowed(request("null", "same-origin")), false);
  assert.equal(contactOriginAllowed(request("https://evansjep.example/path", "same-origin")), false);
  assert.equal(contactOriginAllowed(request("https://user@evansjep.example", "same-origin")), false);
  assert.equal(contactOriginAllowed(request("https://evansjep.example", "same-site")), false);
});
test("allows originless requests only as a compatibility measure", () => {
  assert.equal(contactOriginAllowed(request(undefined, "same-origin")), true);
  assert.equal(contactOriginAllowed(request(undefined, "cross-site")), false);
});

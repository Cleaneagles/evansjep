import assert from "node:assert/strict";
import test from "node:test";
import { resolveCanonicalOrigin } from "../lib/identity.ts";

test("preserves the existing origin until configured", () => {
  assert.equal(resolveCanonicalOrigin(undefined), "https://evansjep.vercel.app");
  assert.equal(resolveCanonicalOrigin(""), "https://evansjep.vercel.app");
  assert.equal(resolveCanonicalOrigin("https://evansjep.vercel.app"), "https://evansjep.vercel.app");
});

test("accepts the exact purchased apex HTTPS origin", () => {
  assert.equal(resolveCanonicalOrigin("https://evansjep.com"), "https://evansjep.com");
});

test("rejects alternate hosts, schemes, credentials, ports and URL components", () => {
  for (const invalid of [
    "http://evansjep.com",
    "https://www.evansjep.com",
    "https://evansjep.com.evil.example",
    "https://evansjep.com@evil.example",
    "https://evil.example@evansjep.com",
    "https://evansjep.com:443",
    "https://evansjep.com/",
    "https://evansjep.com/path",
    "https://evansjep.com?query=1",
    "https://evansjep.com#fragment",
    " https://evansjep.com",
    "https://EVANSJEP.COM",
    "//evansjep.com",
    "https://acceptance.evansjep.com",
  ]) {
    assert.throws(() => resolveCanonicalOrigin(invalid), /Invalid EJ_CANONICAL_ORIGIN/u);
  }
});

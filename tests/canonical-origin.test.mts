import assert from "node:assert/strict";
import test from "node:test";
import { isApprovedCanonicalOrigin, resolveCanonicalOrigin } from "../lib/canonical-origin.ts";

test("defaults to the verified public www destination", () => {
  assert.equal(resolveCanonicalOrigin(undefined), "https://www.evansjep.com");
  assert.equal(resolveCanonicalOrigin(""), "https://www.evansjep.com");
});

test("accepts only the three exact origins for controlled compatibility", () => {
  for (const origin of ["https://www.evansjep.com", "https://evansjep.com", "https://evansjep.vercel.app"]) {
    assert.equal(resolveCanonicalOrigin(origin), origin);
    assert.equal(isApprovedCanonicalOrigin(origin), true);
  }
});

test("rejects alternate hosts, schemes, credentials, ports and URL components", () => {
  for (const invalid of [
    "http://evansjep.com",
    "https://www.evansjep.com.evil.example",
    "https://www.evansjep.com/",
    "https://www.evansjep.com:443",
    "http://www.evansjep.com",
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
    assert.equal(isApprovedCanonicalOrigin(invalid), false);
  }
});

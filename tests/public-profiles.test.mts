import assert from "node:assert/strict";
import { test } from "node:test";
import { publicIdentitySameAs, publicProfiles } from "../lib/public-profiles.ts";

const approved = [
  "https://github.com/evansjep",
  "https://www.youtube.com/@realevansjep",
  "https://www.tiktok.com/@evansjep",
  "https://www.reddit.com/user/evansjep/",
];

test("public profile registry contains only the independently observed destinations for review", () => {
  assert.deepEqual(publicProfiles.map((profile) => profile.href), approved);
  assert.equal(new Set(publicProfiles.map((profile) => profile.id)).size, publicProfiles.length);
  assert.equal(new Set(publicProfiles.map((profile) => profile.name)).size, publicProfiles.length);
  for (const profile of publicProfiles) {
    const url = new URL(profile.href);
    assert.equal(url.protocol, "https:");
    assert.equal(url.username, "");
    assert.equal(url.password, "");
    assert.equal(url.search, "");
    assert.equal(url.hash, "");
  }
});

test("Person sameAs derives from the same public destinations", () => {
  assert.deepEqual(publicIdentitySameAs, approved);
});

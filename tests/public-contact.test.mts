import assert from "node:assert/strict";
import { test } from "node:test";
import { publicContact } from "../lib/public-contact.ts";

test("public correspondence directs to the approved business mailbox without prefilled personal data", () => {
  assert.equal(publicContact.email, "hello@evansjep.com");
  assert.equal(publicContact.href, "mailto:hello@evansjep.com");
  assert.equal(new URL(publicContact.href).search, "");
  assert.equal(new URL(publicContact.href).hash, "");
});

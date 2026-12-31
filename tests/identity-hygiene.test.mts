import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

test("retired parallel public identity configuration does not return", () => {
  assert.equal(existsSync(new URL("../lib/site-config.ts", import.meta.url)), false);
});

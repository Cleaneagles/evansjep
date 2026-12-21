import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const verifier = fileURLToPath(new URL("../scripts/verify-signature-assets.mjs", import.meta.url));

test("signature media verifier rejects absent assets and same-length substituted bytes", () => {
  const root = mkdtempSync(join(tmpdir(), "ej-signature-assets-"));
  try {
    const missing = spawnSync(process.execPath, [verifier, root], { encoding: "utf8" });
    assert.equal(missing.status, 1);
    assert.equal(missing.stderr.match(/missing or unreadable/g)?.length, 5);
    assert.doesNotMatch(missing.stdout, /PASS \|/);

    mkdirSync(join(root, "public/photos"), { recursive: true });
    writeFileSync(join(root, "public/photos/founder-silhouette.webp"), Buffer.alloc(50056));
    const substituted = spawnSync(process.execPath, [verifier, root], { encoding: "utf8" });
    assert.equal(substituted.status, 1);
    assert.match(substituted.stderr, /founder-silhouette\.webp \| byte integrity mismatch/);
    assert.equal(substituted.stderr.match(/missing or unreadable/g)?.length, 4);
    assert.doesNotMatch(substituted.stdout, /PASS \|/);
    assert.match(substituted.stdout, /provenance clearance/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

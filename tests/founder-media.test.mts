import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { biographyPortraitScenes, founderPortraits } from "../lib/founder-media.ts";

test("founder portraits are actual WebP originals or PNG restoration and biography scenes remain valid", () => {
  for (const path of Object.values(founderPortraits)) {
    const bytes = readFileSync(new URL(`../public${path}`, import.meta.url));
    if (path.endsWith(".webp")) {
      assert.equal(bytes.subarray(0, 4).toString(), "RIFF");
      assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
    } else {
      assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    }
  }
  assert.ok(biographyPortraitScenes.every((scene) => scene.image.endsWith("-original.webp")));
  assert.equal(biographyPortraitScenes.length, 3);
  for (const scenes of [biographyPortraitScenes]) {
    let end = 0;
    for (const scene of scenes) {
      assert.ok(scene.start >= end && scene.end > scene.start && scene.end <= 1);
      assert.ok(Object.values(founderPortraits).includes(scene.image));
      end = scene.end;
    }
  }
});

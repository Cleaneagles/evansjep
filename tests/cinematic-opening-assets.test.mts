import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const assets = {
  "opening-curve.webp": {
    "sha": "4d92a5ee8c1c89705369bfea753f66b7db975a1847a2f0cbf5d2366ff7566c9e",
    "bytes": 169308
  },
  "opening-desktop.mp4": {
    "sha": "396ee6d88fdf258e37f28e5f1b271e1ada8b12ce3b641397a772d3dcc024c3bd",
    "bytes": 957910
  },
  "opening-desktop.webp": {
    "sha": "db3d27e2153625dda6bf7949281d2f429bb27f8ea1e5f86e1a8b3d2ace873660",
    "bytes": 50712
  },
  "opening-facade.webp": {
    "sha": "73db4a778c2c50d162741cbc3ae09258f44c1cbba6cb78f3774fb16943fc1359",
    "bytes": 111774
  },
  "opening-mobile.mp4": {
    "sha": "1bb9e4564b71900ce28f9222cbd157b1c9a4980790fbca911953aeb10e1d8684",
    "bytes": 813208
  },
  "opening-mobile.webp": {
    "sha": "becbf3a88e983a3a9285f31404d6bbcb80cd716b8ab87f59e8d01d4598a480df",
    "bytes": 50504
  },
  "opening-threshold.webp": {
    "sha": "f62cd817bae63efe85be051ce0117a1c5ae844cafe4b66c11a28c43c118558cd",
    "bytes": 126336
  }
} as const;

test("cinematic opening includes the approved review frames and exact encoded files", () => {
  for (const [name, expected] of Object.entries(assets)) {
    const bytes = readFileSync(new URL(`../public/media/${name}`, import.meta.url));
    assert.equal(bytes.length, expected.bytes, name);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expected.sha, name);
    if (name.endsWith(".mp4")) assert.ok(bytes.length < 1_000_000, name);
  }
});

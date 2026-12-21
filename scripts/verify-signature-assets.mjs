// Verify the prepared signature asset package before changing page wiring.
// This is a release gate, not a default CI requirement while installation is pending.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const manifest = [
  ["public/photos/founder-silhouette.webp", 50056, "ea973e987394906cbc7c4d6871d2d86377ba1258f0de0d76c80c23e7ee55c472"],
  ["public/photos/about-standing.webp", 240196, "f9a107cf127d64e05486bcc1897a927b3b13d0c2543a56c99162e6cf96e262ee"],
  ["public/photos/about-seated.webp", 102300, "9ad1771b34f62c5af56614255ce812d47e87aec4e7a9e470249bfcdd81c3a5af"],
  ["public/photos/global-outlook.webp", 189946, "409fa9ed32589f121fe44d544b5e7aa99f1fb95f0276369286bdd2a55db418a4"],
  ["public/media/purpose-loop-v4.mp4", 4393053, "0e21ccf0cc1143a1c24f81e486d75083cc7fedfff5ef1feb359d2bbd20555a48"],
];
const root = resolve(process.argv[2] ?? ".");
let failures = 0;
for (const [path, bytes, expected] of manifest) {
  let data;
  try {
    data = readFileSync(resolve(root, path));
  } catch {
    console.error(`BLOCKED | ${path} | missing or unreadable`);
    failures++;
    continue;
  }
  const actual = createHash("sha256").update(data).digest("hex");
  if (data.length !== bytes || actual !== expected) {
    console.error(`BLOCKED | ${path} | byte integrity mismatch`);
    failures++;
  } else {
    console.log(`PASS | ${path} | exact prepared bytes`);
  }
}
console.log("Byte integrity does not establish publication rights. Global Outlook requires provenance clearance; do not upload or publish it before clearance. Keep the existing 48-second film until V4 playback acceptance passes.");
if (failures > 0) process.exitCode = 1;

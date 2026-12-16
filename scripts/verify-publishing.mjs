import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const fixture = mkdtempSync(join(tmpdir(), "evansjep-publishing-"));
const env = { ...process.env, PUBLICATION_FIXTURE_TEST: "1", CONTACT_ENABLED: "false" };

function run(entry, args) {
  const result = spawnSync(process.execPath, [join(root, entry), ...args], {
    cwd: fixture,
    env,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${entry} exited with ${result.status ?? result.signal}`);
}

try {
  for (const source of [
    "app",
    "components",
    "lib",
    "public",
    "tests",
    "package.json",
    "playwright.config.ts",
    "tsconfig.json",
    "next.config.js",
    "next-env.d.ts",
  ]) {
    cpSync(join(root, source), join(fixture, source), { recursive: true });
  }
  cpSync(join(root, "tests/fixtures/publications.json"), join(fixture, "content/publications.json"));
  cpSync(join(root, "tests/fixtures/books.json"), join(fixture, "content/books.json"));
  cpSync(join(root, "tests/fixtures/free-books"), join(fixture, "public/free-books"), {
    recursive: true,
  });
  symlinkSync(join(root, "node_modules"), join(fixture, "node_modules"), "junction");
  run("node_modules/next/dist/bin/next", ["build"]);
  run("node_modules/playwright/cli.js", ["test", "publication-render.spec.ts", "books-render.spec.ts"]);
} finally {
  rmSync(fixture, { recursive: true, force: true });
}

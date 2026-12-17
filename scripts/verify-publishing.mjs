import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const fixture = mkdtempSync(join(tmpdir(), "evansjep-publishing-"));
const env = {
  ...process.env,
  PUBLICATION_FIXTURE_TEST: "1",
  CONTACT_ENABLED: "false",
  EJ_MEMBER_REVIEW: "false",
  EJ_APPWRITE_ACCEPTANCE: "false",
  EJ_WORKSPACE_REVIEW: "false",
  EJ_COMPLIMENTARY_REVIEW: "false",
  EJ_EDITORIAL_REVIEW: "false",
  EJ_LIBRARY_REVIEW: "false",
  EJ_MEMBER_EXPORT_REVIEW: "false",
};
// Fixture routes do not require provider credentials or mailbox secrets.
for (const key of Object.keys(env))
  if (/^(APPWRITE_|EJ_ACCEPTANCE_|NEXT_PUBLIC_SUPABASE_|SUPABASE_)/.test(key)) delete env[key];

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
  // This harness exists only in the disposable build. The real application
  // retains its exact Appwrite gate and never trusts fixture identity headers.
  mkdirSync(join(fixture, "app/fixture-review"), { recursive: true });
  cpSync(
    join(root, "tests/fixtures/workspace-review/page.txt"),
    join(fixture, "app/fixture-review/page.tsx"),
  );
  cpSync(
    join(root, "tests/fixtures/workspace-review/editorial.txt"),
    join(fixture, "app/api/member/editorial/route.ts"),
  );
  cpSync(
    join(root, "tests/fixtures/workspace-review/collection.txt"),
    join(fixture, "app/api/member/collection/route.ts"),
  );
  cpSync(
    join(root, "tests/fixtures/workspace-review/distribution-reader.txt"),
    join(fixture, "lib/appwrite/editorial-reader.ts"),
  );
  cpSync(
    join(root, "tests/fixtures/workspace-review/data-export.txt"),
    join(fixture, "app/api/member/data-export/route.ts"),
  );
  symlinkSync(join(root, "node_modules"), join(fixture, "node_modules"), "junction");
  run("node_modules/next/dist/bin/next", ["build"]);
  run("node_modules/playwright/cli.js", [
    "test",
    "publication-render.spec.ts",
    "books-render.spec.ts",
    "workspace-review.spec.ts",
    "editorial-distribution.spec.ts",
  ]);
} finally {
  rmSync(fixture, { recursive: true, force: true });
}

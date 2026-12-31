import assert from "node:assert/strict";
import { test } from "node:test";
import { isLocalReview, resolveDeploymentContext } from "../lib/deployment-context.js";

test("only an authorized provider production build is indexable", () => {
  assert.equal(resolveDeploymentContext({ VERCEL_ENV: "production" }), "public-production");
  assert.equal(resolveDeploymentContext({ VERCEL: "1", VERCEL_ENV: "preview" }), "hosted-review");
  assert.equal(resolveDeploymentContext({ NETLIFY: "true", CONTEXT: "production" }), "hosted-review");
  const netlify = { NETLIFY: "true", CONTEXT: "production", EJ_NETLIFY_RELEASE: "production" };
  assert.equal(resolveDeploymentContext(netlify), "public-production");
  for (const context of ["deploy-preview", "branch-deploy", "preview-server", "dev", "unknown", ""]) {
    assert.equal(resolveDeploymentContext({ ...netlify, CONTEXT: context }), "hosted-review");
  }
  assert.equal(resolveDeploymentContext({ ...netlify, NETLIFY_LOCAL: "true" }), "hosted-review");
  assert.equal(resolveDeploymentContext({ ...netlify, VERCEL_ENV: "production" }), "hosted-review");
  assert.equal(resolveDeploymentContext({ EJ_NETLIFY_RELEASE: "production" }), "unclassified");
  assert.equal(resolveDeploymentContext({ EJ_BUILD_DEPLOYMENT: "public-production" }), "unclassified");
  assert.equal(resolveDeploymentContext({}), "unclassified");
});

test("hosted and unknown builds cannot acquire local review authority at runtime", () => {
  const local = { EJ_LOCAL_REVIEW: "true" };
  assert.equal(resolveDeploymentContext(local), "local-review");
  assert.equal(isLocalReview(local, "local-review"), true);
  assert.equal(isLocalReview({}, "local-review"), false);
  assert.equal(isLocalReview(local, "hosted-review"), false);
  assert.equal(isLocalReview(local, "public-production"), false);
  assert.equal(isLocalReview(local, "unclassified"), false);
  assert.equal(isLocalReview({ ...local, DEPLOY_URL: "https://example.invalid" }, "local-review"), false);
});

test("Next build marker and HTTP crawler policy agree for each context", async () => {
  const { spawnSync } = await import("node:child_process");
  for (const [env, expected] of [
    [{}, "unclassified"],
    [{ EJ_LOCAL_REVIEW: "true" }, "local-review"],
    [{ VERCEL_ENV: "production" }, "public-production"],
    [{ NETLIFY: "true", CONTEXT: "production" }, "hosted-review"],
    [{ NETLIFY: "true", CONTEXT: "production", EJ_NETLIFY_RELEASE: "production" }, "public-production"],
    [{ NETLIFY: "true", CONTEXT: "deploy-preview", EJ_NETLIFY_RELEASE: "production" }, "hosted-review"],
  ] as const) {
    const result = spawnSync(process.execPath, ["-e", `
      const config = require("./next.config.js");
      config.headers().then(([global]) => console.log(JSON.stringify({
        context: config.env.EJ_BUILD_DEPLOYMENT,
        blocked: global.headers.some(header => header.key === "X-Robots-Tag")
      })));
    `], { env: { PATH: process.env.PATH, ...env }, encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.deepEqual(JSON.parse(result.stdout), {
      context: expected,
      blocked: expected !== "public-production",
    });
  }
});

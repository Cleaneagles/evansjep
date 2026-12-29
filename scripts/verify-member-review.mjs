// Local integration check against the built application, without credentials or provider writes.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const origin = "http://127.0.0.1:4180";
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4180"],
  {
    env: {
      ...process.env,
      EJ_MEMBER_REVIEW: "true",
      EJ_APPWRITE_ACCEPTANCE: "false",
      EJ_MEMBER_ORIGIN: origin,
      VERCEL: "",
      VERCEL_ENV: "",
      CONTACT_ENABLED: "false",
      APPWRITE_SESSION_KEY: "",
      APPWRITE_PROFILE_KEY: "",
      APPWRITE_CONTENT_READ_KEY: "",
    },
    stdio: "inherit",
  },
);

try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    if (child.exitCode !== null) break;
    try {
      const response = await fetch(`${origin}/account`);
      if (response.ok && (await response.text()).includes("Local engineering review only")) {
        ready = true;
        break;
      }
    } catch {
      // Wait for server start.
    }
    await delay(200);
  }
  assert.equal(ready, true, "local review application should start");

  const post = (body, requestedOrigin = origin) => ({
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: requestedOrigin },
    body: JSON.stringify(body),
  });
  const cases = [
    ["/account", {}, 200, "Local engineering review only"],
    ["/api/member/commercial", {}, 503, "Commercial review unavailable."],
    ["/api/member/commercial", post({ operation: "approve" }), 503, "Commercial review unavailable."],
    ["/api/member/commercial", post({ operation: "approve" }, "http://external.invalid"), 403, "Request denied."],
    ["/api/member/auth", {}, 401, "Sign in required."],
    ["/api/member/profile", {}, 403, "Verified member required."],
    ["/api/member/catalogue", {}, 503, "Catalogue unavailable."],
    ["/api/member/download/book-a", {}, 403, "Verified member required."],
    ["/api/member/auth", post({ action: "logout" }, "http://external.invalid"), 403, "Request denied."],
    [
      "/api/member/auth",
      post({
        action: "login",
        email: "synthetic@example.invalid",
        password: "synthetic",
        role: "admin",
      }),
      400,
      "Invalid account request.",
    ],
    ["/api/member/auth", post({ action: "logout" }), 200, "Signed out."],
    [
      "/api/member/data-export",
      post({ action: "export", consent: true }),
      503,
      "Account data export unavailable.",
    ],
    [
      "/api/member/data-export",
      post({ action: "export", consent: true }, "http://external.invalid"),
      403,
      "Request denied.",
    ],
  ];
  for (const [path, options, status, expected] of cases) {
    const result = await fetch(origin + path, options);
    assert.equal(result.status, status, path);
    assert.ok((await result.text()).includes(expected), path);
    assert.equal(result.headers.get("referrer-policy"), "no-referrer", path);
    console.log(`PASS ${options.method ?? "GET"} ${path} => ${status}`);
  }
  console.log(`${cases.length}/${cases.length} local member review checks passed`);
} finally {
  child.kill("SIGTERM");
}

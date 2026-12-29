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
      EJ_OTP_REVIEW: "false",
      EJ_OTP_LOCAL_ONLY: "true",
      APPWRITE_OTP_DIRECTORY_READ_KEY: "",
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
    ["/api/member/otp-review", post({ action: "request", role: "operator" }), 503, "OTP acceptance is disabled."],
    ["/api/member/otp-review", post({ action: "request", role: "operator" }, "http://external.invalid"), 403, "Request denied."],
    ["/api/member/otp-review", post({ action: "request", role: "operator", email: "fixture@example.invalid" }), 400, "Invalid request."],
    ["/api/member/otp-review", post({ action: "confirm", role: "operator", code: "12345" }), 400, "Invalid request."],
    ["/api/member/otp-review", post({ action: "confirm", role: "operator", code: "012345", tokenId: "foreign" }), 400, "Invalid request."],
    ["/api/member/commercial", {}, 503, "Commercial review unavailable."],
    ["/api/member/commercial", post({ operation: "approve" }), 503, "Commercial review unavailable."],
    ["/api/member/commercial", post({ operation: "approve" }, "http://external.invalid"), 403, "Request denied."],
    ["/api/member/auth", {}, 401, "Sign in required."],
    ["/api/member/auth", post({ action: "signup", email: "fixture@example.invalid", password: "fixture-password", name: "Fixture" }), 403, "Use the local OTP activation interface."],
    ["/api/member/auth", post({ action: "login", email: "fixture@example.invalid", password: "fixture-password" }), 403, "Use the local OTP activation interface."],
    ["/api/member/auth", post({ action: "recovery-request", email: "fixture@example.invalid" }), 403, "Use the local OTP activation interface."],
    ["/api/member/auth", post({ action: "recovery-confirm", userId: "fixture", secret: "fixture", password: "fixture-password" }), 403, "Use the local OTP activation interface."],
    ["/api/member/auth", post({ action: "verify-confirm", userId: "outside", secret: "fixture" }), 403, "Use the local OTP activation interface."],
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
    ["/api/member/auth", post({ action: "totp", code: "012345" }), 401, "Sign in required."],
    ["/api/member/auth", post({ action: "totp", code: "12345" }), 400, "Invalid account request."],
    ["/api/member/auth", post({ action: "totp", code: "012345", challengeId: "foreign" }), 400, "Invalid account request."],
    ["/api/member/auth", post({ action: "totp", code: "012345" }, "http://external.invalid"), 403, "Request denied."],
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
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    let verified = false;
    let attempts = 0;
    await page.route("**/api/member/auth", async route => {
      if (route.request().method() === "GET") {
        return verified ? route.fulfill({ json: { member: { name: "Sample operator", emailVerified: false } } }) :
          route.fulfill({ status: 401, json: { mfaRequired: true } });
      }
      const data = route.request().postDataJSON();
      assert.deepEqual(Object.keys(data).sort(), ["action", "code"]);
      assert.equal(data.action, "totp");
      attempts++;
      verified = data.code === "012345";
      return verified ? route.fulfill({ json: { message: "Authenticator verified." } }) :
        route.fulfill({ status: 400, json: { error: "Check the code." } });
    });
    await page.goto(origin + "/account");
    const field = page.getByLabel("Authenticator code");
    await field.fill("123456");
    await page.getByRole("button", { name: "Verify code" }).click();
    await page.getByText("Check the code.").waitFor();
    assert.equal(await field.inputValue(), "");
    await field.fill("012345");
    await page.getByRole("button", { name: "Verify code" }).click();
    await page.getByText("Signed in as Sample operator.").waitFor();
    assert.equal(attempts, 2);
    assert.equal(page.url(), origin + "/account");
    console.log("PASS | Simulated authenticator retry, input clearing and sign-in.");
  } finally {
    await browser.close();
  }
} finally {
  child.kill("SIGTERM");
}

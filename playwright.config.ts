import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 4173",
    url: "http://127.0.0.1:4173",
    env: process.env.EJ_PUBLIC_RELEASE_FIXTURE === "1"
      ? {}
      : { CONTACT_ENABLED: "false", EJ_MEMBER_REVIEW: "false" },
    reuseExistingServer: false,
  },
});

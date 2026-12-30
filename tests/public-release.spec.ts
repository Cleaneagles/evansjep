import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.skip(process.env.EJ_PUBLIC_RELEASE_FIXTURE !== "1", "Disposable production-mode fixture only");

test("public upgrade is available while unaccepted hosted operations fail closed", async ({ request, page }) => {
  const origin = process.env.EJ_CANONICAL_ORIGIN || "https://evansjep.vercel.app";
  const otherOrigin = origin === "https://evansjep.com" ? "https://evansjep.vercel.app" : "https://evansjep.com";
  const routes = [
    "/", "/about", "/pectran", "/thinking", "/discover", "/engineering", "/journeys",
    "/start", "/start/website", "/studio", "/studio/website", "/services", "/services/websites",
    "/books", "/my-library", "/community", "/collaboration", "/contact", "/media",
  ];
  for (const route of routes) {
    expect((await request.get(route)).status(), route).toBe(200);
  }
  const home = await request.get("/");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home.headers()["x-robots-tag"]).toBeUndefined();
  const html = await home.text();
  expect(html).toContain(`rel="canonical" href="${origin}"`);
  expect(html).toContain(`property="og:url" content="${origin}"`);
  expect(html).toContain(`"url":"${origin}"`);
  const service = await (await request.get("/services/websites")).text();
  expect(service).toContain(`rel="canonical" href="${origin}/services/websites"`);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${origin}/services/websites</loc>`);
  expect(sitemap).not.toContain("/client-workspace");
  expect(sitemap).not.toContain("/account");
  expect(sitemap).not.toContain(otherOrigin);
  const rss = await (await request.get("/feed.xml")).text();
  expect(rss).toContain(`<link>${origin}</link>`);
  expect(rss).not.toContain(otherOrigin);
  await page.goto("/start/business");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download worksheet" }).click();
  const worksheet = await readFile(await (await downloadEvent).path(), "utf8");
  expect(worksheet).toContain(`${origin}/collaboration/business`);
  expect(worksheet).not.toContain(otherOrigin);
  await page.goto("/services");
  await expect(page.getByRole("link", { name: "Explore the project workspace" })).toHaveCount(0);
  await page.goto("/account");
  await expect(page.getByText("Member account services are not available yet.")).toBeVisible();
  expect((await request.get("/client-workspace")).status()).toBe(404);
  expect((await request.get("/account/otp-review")).status()).toBe(404);
  expect((await request.get("/api/member/otp-review")).status()).toBe(404);
  const auth = await request.get("/api/member/auth");
  expect(auth.status()).toBe(503);
  expect(auth.headers()["cache-control"]).toContain("no-store");
  expect((await request.post("/api/member/auth", { data: {} })).status()).toBe(503);
  const contact = await request.post("/api/contact", {
    data: { email: "release-fixture@example.test", message: "Fictional release fixture only." },
  });
  expect(contact.status()).toBe(503);
  expect(contact.headers()["set-cookie"]).toBeUndefined();
});

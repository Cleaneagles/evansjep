import { expect, test } from "@playwright/test";

test.skip(process.env.EJ_PUBLIC_RELEASE_FIXTURE !== "1", "Disposable production-mode fixture only");

test("public upgrade is available while unaccepted hosted operations fail closed", async ({ request, page }) => {
  const origin = "https://evansjep.vercel.app";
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
  expect(await home.text()).toContain(`rel="canonical" href="${origin}"`);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${origin}/services/websites</loc>`);
  expect(sitemap).not.toContain("/client-workspace");
  expect(sitemap).not.toContain("/account");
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

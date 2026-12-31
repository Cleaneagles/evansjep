import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.skip(process.env.EJ_PUBLIC_RELEASE_FIXTURE !== "1", "Disposable production-mode fixture only");

test("public upgrade is available while unaccepted hosted operations fail closed", async ({ request, page }) => {
  const origin = process.env.EJ_CANONICAL_ORIGIN || "https://www.evansjep.com";
  const alternateOrigins = ["https://www.evansjep.com", "https://evansjep.com", "https://evansjep.vercel.app"].filter((candidate) => candidate !== origin);
  const routes = [
    "/", "/about", "/pectran", "/thinking", "/discover", "/engineering", "/journeys",
    "/start", "/start/website", "/studio", "/studio/website", "/services", "/services/websites",
    "/products", "/products/launch-packages", "/products/business-launch-kit", "/products/commerce-launch-kit", "/products/brand-identity-kit", "/products/marketing-launch-kit",
    "/templates", "/templates/service-business", "/templates/creative-portfolio", "/templates/organization",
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
  for (const route of ["/about", "/research", "/engineering", "/services", "/services/websites", "/discover", "/products", "/products/launch-packages", "/products/business-launch-kit", "/products/commerce-launch-kit", "/products/brand-identity-kit", "/products/marketing-launch-kit", "/templates", "/templates/service-business", "/templates/creative-portfolio", "/templates/organization"]) {
    const body = await (await request.get(route)).text();
    expect(body, route).toContain(`rel="canonical" href="${origin}${route}"`);
    expect(body, route).toContain(`property="og:url" content="${origin}${route}"`);
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${origin}/services/websites</loc>`);
  for (const path of ["/products", "/products/launch-packages", "/products/business-launch-kit", "/products/commerce-launch-kit", "/products/brand-identity-kit", "/products/marketing-launch-kit", "/templates", "/templates/service-business", "/templates/creative-portfolio", "/templates/organization"]) expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
  expect(sitemap).not.toContain("/client-workspace");
  expect(sitemap).not.toContain("/account");
  for (const alternate of alternateOrigins) expect(sitemap).not.toContain(alternate);
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)];
  expect(locations.length).toBeGreaterThan(10);
  for (const [, location] of locations) expect(new URL(location).origin).toBe(origin);
  const rss = await (await request.get("/feed.xml")).text();
  expect(rss).toContain(`<link>${origin}</link>`);
  for (const alternate of alternateOrigins) expect(rss).not.toContain(alternate);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (url: string) => { sessionStorage.setItem("fixture-public-share", url); },
    } });
  });
  await page.goto("/discover?q=synthetic-private-query&source=all");
  await page.getByRole("button", { name: "Copy link" }).click();
  expect(await page.evaluate(() => sessionStorage.getItem("fixture-public-share"))).toBe(`${origin}/discover`);
  await page.goto("/start/business");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download worksheet" }).click();
  const worksheet = await readFile(await (await downloadEvent).path(), "utf8");
  expect(worksheet).toContain(`${origin}/collaboration/business`);
  for (const alternate of alternateOrigins) expect(worksheet).not.toContain(alternate);
  // The official-origin migration must preserve the approved identity and
  // direct correspondence introduced by PR #41, even in production mode.
  const profiles = [
    ["GitHub", "https://github.com/evansjep"],
    ["YouTube", "https://www.youtube.com/@realevansjep"],
    ["TikTok", "https://www.tiktok.com/@evansjep"],
    ["Reddit", "https://www.reddit.com/user/evansjep/"],
  ] as const;
  for (const route of ["/", "/about"]) {
    await page.goto(route);
    const group = page.getByRole("navigation", { name: "Official profiles" });
    await expect(group).toHaveCount(1);
    await expect(group.getByRole("link")).toHaveCount(profiles.length);
    for (const [name, href] of profiles) {
      await expect(group.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
  }
  await page.goto("/");
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  const person = jsonLd.map((value) => JSON.parse(value)).find((value) => value["@type"] === "Person");
  expect(person?.url).toBe(origin);
  expect(person?.sameAs).toEqual(profiles.map(([, href]) => href));
  await page.goto("/contact");
  const correspondence = page.getByRole("region", { name: "Email Evans Jep" });
  await expect(correspondence.getByRole("link", { name: "hello@evansjep.com", exact: true })).toHaveAttribute("href", "mailto:hello@evansjep.com");
  await expect(page.getByRole("button", { name: "Send message" })).toHaveCount(0);
  await page.goto("/pectran");
  await expect(page.locator('a[href="mailto:hello@evansjep.com"]')).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Official profiles" })).toHaveCount(0);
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

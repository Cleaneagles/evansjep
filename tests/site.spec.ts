import { navigationDisclosure } from "./helpers/navigation-disclosure";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const expectedOrigin = process.env.EJ_CANONICAL_ORIGIN || "https://www.evansjep.com";

const publicRoutes = [
  "/",
  "/about",
  "/start",
  "/studio",
  "/services",
  "/media",
  "/thinking",
  "/research",
  "/principles",
  "/contact",
  "/privacy",
  "/accessibility",
];
const historicalRoutes = ["/about-founder", "/ecosystem", "/execution", "/writing", "/god-architect"];

test("public and historical routes resolve with the correct disclosure policy", async ({ request }) => {
  for (const route of [...publicRoutes, ...historicalRoutes]) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    const html = await response.text();
    if (historicalRoutes.includes(route)) {
      expect(html, route).toContain('name="robots" content="noindex, nofollow"');
    } else {
      const canonical =
        route === "/" ? expectedOrigin : `${expectedOrigin}${route}`;
      expect(html).toMatch(new RegExp(`rel="canonical" href="${canonical.replaceAll(".", "\\.")}"`));
    }
  }
  const redirect = await request.get("/philosophy", { maxRedirects: 0 });
  expect(redirect.status()).toBe(308);
  expect(redirect.headers().location).toBe("/principles");
  for (const [legacy, current] of [
    ["/about-founder", "/about"],
    ["/now", "/focus"],
    ["/ecosystem", "/enterprise"],
    ["/execution", "/focus"],
    ["/writing", "/thinking"],
    ["/god-architect", "/divine-architecture"],
  ]) {
    const response = await request.get(legacy, { maxRedirects: 0 });
    expect(response.status(), legacy).toBe(308);
    expect(response.headers().location).toBe(current);
  }
  const ventures = await request.get("/ventures");
  expect(ventures.status()).toBe(200);
  const venturesHtml = await ventures.text();
  expect(venturesHtml).toContain('name="robots" content="noindex, nofollow"');
  expect(venturesHtml).toContain("No approved independent enterprise records");
  const mediaHtml = await (await request.get("/media")).text();
  expect(mediaHtml).toContain("Editorial enquiries");
  expect(mediaHtml).toContain("Builder.");
  expect(mediaHtml).not.toContain("CEO of Pectrium");
  expect((await request.get("/unavailable-section")).status()).toBe(404);
  expect((await request.get("/thinking/unavailable-record")).status()).toBe(404);
});

test("discovery documents and social imagery return the expected format", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()["x-robots-tag"]).toContain("noindex");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const route of publicRoutes)
    expect(sitemap).toContain(`<loc>${expectedOrigin}${route}</loc>`);
  const alternateOrigins = ["https://www.evansjep.com", "https://evansjep.com", "https://evansjep.vercel.app"].filter((origin) => origin !== expectedOrigin);
  for (const alternate of alternateOrigins) expect(sitemap).not.toContain(alternate);
  expect(sitemap).not.toContain("god-architect");
  expect(sitemap).not.toContain("/ventures</loc>");
  const rss = await request.get("/feed.xml");
  expect(rss.headers()["content-type"]).toContain("application/rss+xml");
  const rssBody = await rss.text();
  expect(rssBody).toContain("<rss");
  expect(rssBody).toContain(`<link>${expectedOrigin}</link>`);
  for (const alternate of alternateOrigins) expect(rssBody).not.toContain(alternate);
  const html = await home.text();
  expect(html).toContain(`property="og:url" content="${expectedOrigin}`);
  expect(html).toContain(`"url":"${expectedOrigin}"`);
  const image = await request.get("/opengraph-image");
  expect(image.headers()["content-type"]).toContain("image/png");
});

test("home and editorial pages render and their internal links resolve", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Beyond the surface." })).toBeVisible();
  await expect(
    page.getByText("Engineering, research and digital solutions for people building something meaningful.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".builder-cinematic")).toBeVisible();
  await page.getByRole("link", { name: "Explore Insights" }).click();
  await expect(page).toHaveURL(/\/thinking$/u);
  const links = new Set<string>();
  for (const route of publicRoutes) {
    await page.goto(route);
    for (const link of await page
      .locator("a[href]")
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")))) {
      if (link?.startsWith("/") && !link.startsWith("//")) links.add(link);
    }
  }
  for (const link of links) expect((await request.get(link)).ok(), link).toBeTruthy();
});

test("cinematic homepage and biography connect to real editorial and institutional destinations", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator(".builder-cinematic")).toBeVisible();
  await page.locator(".home-founder-story").getByRole("link", { name: "Discover the journey" }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole("heading", { level: 1, name: "A life entrusted with purpose." })).toBeVisible();
  const portrait = page.locator(".cinematic-poster");
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  expect(await page.evaluate(async () => {
    const image = new Image();
    image.src = "/photos/evans-jep-hero-enhanced.webp";
    await image.decode();
    return image.naturalWidth > 0;
  })).toBe(true);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Evans Jep home" })).toHaveCount(2);
  const logo = await request.get("/brand/evans-jep-lockup.svg");
  expect(logo.ok()).toBeTruthy();
  expect(logo.headers()["content-type"]).toContain("image/svg+xml");
  const hero = await request.get("/photos/evans-jep-hero-enhanced.webp");
  expect(hero.headers()["content-type"]).toContain("image/webp");
  await expect(page.getByRole("link", { name: "Discover PECTRAN" })).toHaveAttribute("href", "/pectran");
  await expect(page.locator(".home-experience").getByRole("link", { name: /Boundaries and dependency direction/ })).toHaveCount(0);
  await page.locator(".chapter-creation").getByRole("link", { name: "Engineering Library" }).click();
  await expect(page.getByRole("link", { name: /Boundaries and dependency direction/ })).toHaveAttribute(
    "href",
    "/engineering/architecture",
  );
  await page.getByRole("link", { name: /Retries, duplicates and partial failure/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Retries, duplicates and partial failure",
  );
  await expect(page.locator(".home-experience")).toHaveCount(0);
  await page.goto("/");
  await expect(page.locator(".home-directory").getByText("Rooted in Christ. Committed to excellence.", { exact: true })).toBeVisible();
  await expect(page.locator(".home-experience").getByRole("heading", { name: /My Word/ })).toHaveCount(0);
  await page.locator(".home-founder-story").getByRole("link", { name: "Discover the journey" }).click();
  await page.getByRole("link", { name: "My Word — 2027", exact: true }).click();
  await expect(page).toHaveURL(/\/my-word\/2027$/u);
  await expect(page.getByText("A trophy of His victory.", { exact: true })).toBeVisible();
});

test("layouts fit the supported widths and mobile navigation is keyboard operable", async ({ page }) => {
  test.setTimeout(180000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/thinking", "/contact", "/media", "/ventures"]) {
      await page.goto(path);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${path} at ${width}px`,
      ).toBeLessThanOrEqual(width);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  const menu = page.getByLabel("Toggle navigation");
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details.mobile-nav")).toHaveAttribute("open", "");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    navigationDisclosure(page.getByRole("navigation", { name: "Mobile navigation" }), "Founder"),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toHaveCount(0);
});

test("representative public pages have no axe findings", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/about", "/thinking", "/contact", "/principles", "/media", "/ventures"]) {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations, path).toEqual([]);
  }
});

test("contact refuses unavailable, malformed and oversized requests without persistence", async ({
  request,
}) => {
  const path = "/api/contact";
  const data = { email: "sample@example.invalid", message: "Synthetic test correspondence." };
  expect((await request.post(path, { data })).status()).toBe(503);
  expect((await request.post(path, { data: { email: "unknown", message: "" } })).status()).toBe(400);
  expect(
    (await request.post(path, { headers: { "content-type": "text/plain" }, data: "hello" })).status(),
  ).toBe(415);
  expect((await request.post(path, { data: { ...data, message: "A".repeat(25_000) } })).status()).toBe(
    413,
  );
  expect(
    (await request.post(path, { headers: { "sec-fetch-site": "cross-site" }, data })).status(),
  ).toBe(403);
});

test("public knowledge discovery is reachable from home, mobile navigation and My Library", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "Explore all knowledge" }).click();
  await expect(page).toHaveURL(/\/discover$/u);
  await page.getByLabel("Toggle navigation").click();
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  await mobile.getByRole("link", { name: "My Library" }).click();
  await expect(page).toHaveURL(/\/my-library$/u);
  await page.getByRole("link", { name: "Discover public knowledge" }).click();
  await expect(page).toHaveURL(/\/discover$/u);
  await page.getByLabel("Toggle navigation").click();
  await mobile.getByRole("link", { name: "Search knowledge" }).click();
  await expect(page.locator("details.mobile-nav")).not.toHaveAttribute("open", "");
  await expect(page).toHaveURL(/\/discover$/u);
});

test("knowledge discovery filters real resources and handles empty results", async ({ page }) => {
  await page.goto("/discover");
  await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search knowledge" }).fill("bounded tool execution");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("link", { name: "Bounded tool execution" })).toHaveAttribute("href", "/engineering/agents");
  await page.getByRole("searchbox", { name: "Search knowledge" }).fill("no-such-resource-451");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("0 resources found.");
  await expect(page.getByText("Try a broader term", { exact: false })).toBeVisible();
});


test("professional discovery separates optional Scripture taxonomy without private reflections", async ({ page }) => {
  await page.goto("/discover?q=bezalel");
  await expect(page.getByLabel("Resource type")).toHaveValue("professional");
  await expect(page.getByRole("status")).toHaveText("0 resources found.");
  await expect(page.getByText("Scripture references and study prompts", { exact: false })).toHaveCount(0);
  await page.goto("/discover?q=bezalel&source=scripture");
  await expect(page.getByRole("link", { name: "Bezalel", exact: true })).toHaveAttribute(
    "href",
    "/divine-architecture/subjects/bezalel",
  );
  await expect(page.getByText("Exodus 31 — Scripture reading reference", { exact: true })).toBeVisible();
  await expect(page.getByText("Scripture references and study prompts are not approved theological interpretations.", { exact: false })).toBeVisible();
  await page.goto("/discover?q=no-such-private-reflection-451");
  await expect(page.getByRole("status")).toHaveText("0 resources found.");
});

test("research distinguishes approved publications from instructional inquiries", async ({ page }) => {
  await page.goto("/research");
  const archive = page.getByRole("region", { name: "Research publications" });
  await expect(archive).toBeVisible();
  const inquiries = page.getByRole("region", { name: "Areas of inquiry" });
  await expect(inquiries).toBeVisible();
  await expect(inquiries.getByText("These resources are not claims of completed original research.", { exact: false })).toBeVisible();
  await expect(inquiries.getByRole("link", { name: "Systems architecture", exact: true })).toHaveAttribute("href", "/engineering/architecture");
  await expect(inquiries.getByRole("link", { name: "Explore collaboration" })).toHaveAttribute("href", "/collaboration");
});

test("knowledge discovery filters public source types and resets safely", async ({ page }) => {
  await page.goto("/discover?q=bezalel&source=scripture");
  await expect(page.getByRole("link", { name: "Bezalel", exact: true })).toBeVisible();
  await page.getByLabel("Resource type").selectOption("engineering");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("status")).toHaveText("0 resources found.");
  await page.getByLabel("Resource type").selectOption("scripture");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("link", { name: "Bezalel", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Clear search", exact: true }).click();
  await expect(page).toHaveURL(/\/discover$/u);
  await expect(page.getByLabel("Resource type")).toHaveValue("professional");
  await expect(page.getByRole("searchbox", { name: "Search knowledge" })).toHaveValue("");
  await page.goto("/discover?q=bezalel&source=unknown");
  await expect(page.getByLabel("Resource type")).toHaveValue("professional");
  await expect(page.getByRole("status")).toHaveText("0 resources found.");
  await page.goto("/discover?q=bezalel&source=all");
  await expect(page.getByRole("link", { name: "Bezalel", exact: true })).toBeVisible();
});

test("homepage ends with three concise professional perspectives and a clear invitation", async ({ page }) => {
  await page.goto("/");
  const landing = page.locator(".home-experience");
  await expect(landing.locator(".home-chapter")).toHaveCount(5);
  for (const chapter of await landing.locator(".home-chapter").all()) {
    await expect(chapter.getByRole("heading", { level: 2 })).toHaveCount(1);
    await expect(chapter.locator(".home-chapter-action").getByRole("link")).toHaveCount(1);
    await expect(chapter.locator(".chapter-evidence").getByRole("heading", { level: 3 })).toHaveCount(1);
    await expect(chapter.locator(".chapter-evidence-link")).toHaveCount(1);
  }
  const perspectives = landing.getByRole("region", { name: "Professional perspectives" });
  await expect(perspectives.getByRole("heading", { level: 2 })).toHaveCount(3);
  await expect(perspectives.getByRole("link", { name: "Operating model" })).toHaveAttribute("href", "/about#method");
  await expect(perspectives.getByRole("link", { name: "Explore research" })).toHaveAttribute("href", "/research");
  await expect(perspectives.getByRole("link", { name: "Explore Practice Studio" })).toHaveAttribute("href", "/studio");
  await expect(landing.getByRole("heading", { name: "Created with purpose." })).toHaveCount(0);
  await expect(landing.locator(".home-closing").getByRole("link", { name: "Explore professional services" })).toHaveAttribute("href", "/services");
  await expect(landing.locator(".home-closing").getByRole("link", { name: "Contact & enquiry information" })).toHaveAttribute("href", "/contact");
});

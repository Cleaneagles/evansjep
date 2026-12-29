import { expect, test } from "@playwright/test";

const backgrounds = {
  "/about": "/photos/founder-silhouette.webp",
  "/focus": "/media/focus.webp",
  "/thinking": "/media/understanding.webp",
  "/research": "/media/understanding.webp",
  "/community": "/media/understanding.webp",
  "/engineering": "/media/creation.webp",
  "/pectran": "/media/enterprise.webp",
  "/collaboration": "/media/enterprise.webp",
  "/contact": "/media/purpose-secondary.webp",
  "/books": "/media/library.webp",
  "/my-library": "/media/library.webp",
  "/my-word": "/media/contemplation.webp",
  "/divine-architecture": "/media/contemplation.webp",
};

for (const width of [375, 1440]) {
  test(`signature backgrounds, headlines and typography at ${width}px`, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [route, src] of Object.entries(backgrounds)) {
      await page.goto(route);
      const layer = page.locator(".environment-image");
      await expect(layer, route).toHaveCSS("background-image", `url("${new URL(src, page.url())}")`);
      await page.evaluate(async (path) => {
        const photo = new Image();
        photo.src = path;
        await Promise.all([photo.decode(), document.fonts.ready]);
      }, src);
      const heading = page.locator(".environment-copy h1");
      await expect(heading).toBeInViewport({ ratio: 1 });
      await expect(heading).toHaveCSS("font-family", /Instrument Serif/);
      await expect(page.locator("body")).toHaveCSS("font-family", /Manrope/);
      const bounds = await layer.boundingBox();
      expect(bounds, route).toMatchObject({ x: 0, y: 0, width });
      const compact = await page.locator(".environment-compact").count();
      expect(bounds?.height, route).toBeGreaterThanOrEqual(compact ? 340 : width === 375 ? 812 * 0.56 - 1 : 812 * 0.65 - 1);
      expect(bounds?.height, route).toBeLessThanOrEqual(812);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(width);
    }
  });
}

test("the homepage plays the supplied loop and respects motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect.poll(() => page.locator(".cinematic-poster").evaluate((image: HTMLImageElement) => new URL(image.currentSrc).pathname.includes("/photos/3038740/") || new URL(image.currentSrc).pathname.includes("/media/purpose-architecture-desktop.webp"))).toBe(true);
  await expect(page.locator("video")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const film = page.locator(".cinematic-video");
  await expect(film).toHaveAttribute("src", "/media/purpose-architecture-mobile.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(1080);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => Number.isFinite(v.duration) ? v.duration : 0)).toBeGreaterThan(5);
  await expect(film).toHaveJSProperty("loop", true);
  await expect(film).toHaveJSProperty("muted", true);
  await expect(film).toHaveCSS("object-fit", "cover");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  const motion = page.getByLabel("Background motion", { exact: true });
  await motion.selectOption("off");
  await expect(page.locator(".cinematic-video")).toHaveCount(0);
  await motion.selectOption("system");
  await expect(page.locator(".cinematic-video")).toHaveCount(1);
  const bounds = await page.locator(".cinematic-video").boundingBox();
  expect(bounds?.width).toBe(390);
  expect(bounds?.height).toBeGreaterThan(740);
});

test("mobile cinematic playback wraps and stops when reduced motion is enabled", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const film = page.locator(".cinematic-video");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await expect(film).toHaveJSProperty("playsInline", true);
  await film.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.5; });
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10000 }).toBeLessThan(3);
  await expect(film).toHaveJSProperty("paused", false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(film).toHaveCount(0);
  await expect(page.locator(".cinematic-poster")).toBeVisible();
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
});

test("Biography closes with only the mission before the site footer", async ({ page }) => {
  await page.goto("/about");
  const closing = page.locator(".biography-closing:last-child");
  await expect(closing).toHaveText("Creating lasting value and advancing God’s purpose.");
  await expect(closing.locator("> *")).toHaveCount(1);
  await expect(page.locator("footer .brand-lockup-image")).toHaveCSS("filter", "none");
  const footerGroups = [
    { name: "Explore", links: [["Founder & Biography", "/about"], ["Books & Publications", "/books"]] },
    { name: "Founder and engagement", links: [["Faith & Convictions", "/about#faith"], ["Founder's Office", "/about#office"], ["Media & Press", "/about#media"], ["Contact", "/contact"]] },
    { name: "Knowledge and community", links: [["Search", "/discover"], ["Forum", "/community"], ["My Library", "/my-library"]] },
    { name: "Website information", links: [["Privacy", "/privacy"], ["Accessibility", "/accessibility"], ["RSS", "/feed.xml"]] },
  ];
  for (const { name, links } of footerGroups) {
    const nav = page.locator("footer").getByRole("navigation", { name, exact: true });
    await expect(nav).toBeVisible();
    for (const [label, href] of links) {
      await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
    }
  }
});

test("research searches include instructional inquiries", async ({ page }) => {
  await page.goto("/discover?source=research&q=systems+architecture");
  await expect(page.getByRole("link", { name: "Systems architecture", exact: true })).toHaveAttribute(
    "href",
    "/engineering/architecture",
  );
  await expect(page.locator(".knowledge-results")).toContainText("Instructional inquiry");
});

test("the additional impeller photograph decodes", async ({ page }) => {
  await page.goto("/research");
  expect(
    await page.evaluate(async () => {
      const photo = new Image();
      photo.src = "/media/impeller.webp";
      await photo.decode();
      return photo.naturalWidth;
    }),
  ).toBeGreaterThan(0);
});

test("manual appearance overrides system preference on reading pages", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/discover");
  const appearance = page.getByLabel("Appearance", { exact: true });
  await appearance.selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-appearance", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 247)");
  await page.reload();
  await expect(appearance).toHaveValue("light");
  await appearance.selectOption("dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(12, 14, 13)");
  await appearance.selectOption("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 247)");
});

test("authorized biography assets decode; withheld image is never installed", async ({ page, request }) => {
  await page.goto("/about");
  for (const src of ["/photos/about-standing.webp", "/photos/about-seated.webp"]) {
    const photo = page.locator(`img[src="${src}"]`);
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
  const held = await request.get("/photos/global-outlook.webp");
  expect(held.status()).toBe(404);
  const legacy = await request.get("/media/purpose-loop.mp4");
  expect(legacy.ok()).toBe(true);
});

test("desktop cinematic film uses native UHD and the responsive poster", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const film = page.locator(".cinematic-video");
  await expect(film).toHaveAttribute("src", "/media/purpose-architecture-desktop.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoWidth), { timeout: 15000 }).toBe(3840);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoHeight)).toBe(2160);
  await expect.poll(() => page.locator(".cinematic-poster").evaluate((image: HTMLImageElement) => new URL(image.currentSrc).pathname.includes("/photos/3038740/") || new URL(image.currentSrc).pathname.includes("/media/purpose-architecture-desktop.webp"))).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(film).toHaveAttribute("src", "/media/purpose-architecture-mobile.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoHeight)).toBe(1920);
});

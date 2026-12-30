import { expect, test } from "@playwright/test";

const backgrounds = {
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

test("the homepage uses a five-scene portrait film and respects motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.locator(".builder-hero");
  const poster = hero.locator(".cinematic-poster");
  await expect.poll(() => poster.evaluate((image: HTMLImageElement) => new URL(image.currentSrc).pathname)).toBe("/media/opening-mobile.webp");
  await expect.poll(() => poster.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(hero.locator(".builder-cinematic")).toHaveAttribute("data-motion", "off");
  await expect(page.locator("video")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(hero.locator(".builder-cinematic")).toHaveAttribute("data-motion", "on");
  const film = hero.locator(".cinematic-video");
  await expect(film).toHaveAttribute("src", "/media/opening-mobile.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(720);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await expect(film).toHaveJSProperty("muted", true);
  await expect(film).toHaveJSProperty("loop", true);
  await expect(film).toHaveJSProperty("playsInline", true);
  await page.getByLabel("Toggle navigation").click();
  await page.getByRole("button", { name: "Display preferences", exact: true }).click();
  const motion = page.getByLabel("Background motion", { exact: true });
  await motion.selectOption("off");
  await expect(hero.locator(".builder-cinematic")).toHaveAttribute("data-motion", "off");
  await expect(poster).toHaveCSS("animation-name", "none");
  await expect(film).toHaveCount(0);
  await motion.selectOption("system");
  await expect(hero.locator(".builder-cinematic")).toHaveAttribute("data-motion", "on");
  await page.getByLabel("Toggle navigation").click();
  await page.locator(".builder-hero").scrollIntoViewIfNeeded();
  const bounds = await hero.boundingBox();
  expect(bounds?.x).toBe(0);
  expect(bounds?.width).toBe(390);
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
});

test("biography retains native mobile cinematic playback and reduced motion fallback", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about");
  const film = page.locator(".cinematic-video");
  await expect(film).toHaveAttribute("src", "/media/purpose-architecture-mobile.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(1080);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await expect(film).toHaveJSProperty("loop", true);
  await expect(film).toHaveJSProperty("muted", true);
  await expect(film).toHaveJSProperty("playsInline", true);
  await film.evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.5; });
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10000 }).toBeLessThan(3);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(film).toHaveCount(0);
  await expect(page.locator(".cinematic-poster")).toBeVisible();
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
});

test("Biography keeps its mission and receives a contextual final chapter rather than a site footer", async ({ page }) => {
  await page.goto("/about");
  const closing = page.locator(".biography-closing:last-child");
  await expect(closing).toHaveText("Creating lasting value and advancing God’s purpose.");
  await expect(closing.locator("> *")).toHaveCount(1);
  await expect(page.locator(".home-directory")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Let understanding become action." })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Continue from this page" }).getByRole("link", { name: /guiding principles/ })).toHaveAttribute("href", "/principles");
  await page.getByLabel("Toggle navigation").click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await menu.getByRole("button", { name: "Display preferences", exact: true }).click();
  for (const [label, href] of [["Privacy", "/privacy"], ["Accessibility", "/accessibility"], ["RSS", "/feed.xml"]]) {
    await expect(menu.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
  }
  await expect(menu.getByLabel("Appearance", { exact: true })).toBeVisible();
  await expect(menu.getByLabel("Background motion", { exact: true })).toBeVisible();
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
  await page.getByLabel("Toggle navigation").click();
  await page.getByRole("button", { name: "Display preferences", exact: true }).click();
  const appearance = page.getByLabel("Appearance", { exact: true });
  await appearance.selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-appearance", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 247)");
  await page.reload();
  await page.getByLabel("Toggle navigation").click();
  await page.getByRole("button", { name: "Display preferences", exact: true }).click();
  await expect(appearance).toHaveValue("light");
  await appearance.selectOption("dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(12, 14, 13)");
  await appearance.selectOption("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(248, 249, 247)");
});

test("authorized biography assets decode; withheld image is never installed", async ({ page, request }) => {
  await page.goto("/about");
  for (const src of ["/photos/heritage-profile-original.webp", "/photos/heritage-seated-original.webp"]) {
    const photo = page.locator(`img[src="${src}"]`);
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('img[src="/photos/about-standing.webp"], img[src="/photos/about-seated.webp"]')).toHaveCount(0);
  const held = await request.get("/photos/global-outlook.webp");
  expect(held.status()).toBe(404);
  const legacy = await request.get("/media/purpose-loop.mp4");
  expect(legacy.ok()).toBe(true);
});

test("biography cinematic film retains native UHD and responsive playback", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/about");
  const film = page.locator(".cinematic-video");
  await expect(film).toHaveAttribute("src", "/media/purpose-architecture-desktop.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoWidth), { timeout: 15000 }).toBe(3840);
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoHeight)).toBe(2160);
  await expect(page.locator(".builder-cinematic")).toHaveClass(/cinematic-portrait-poster/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(film).toHaveAttribute("src", "/media/purpose-architecture-mobile.mp4");
  await expect.poll(() => film.evaluate((v: HTMLVideoElement) => v.videoHeight)).toBe(1920);
});

test("photographic chapters form a continuous full-width experience", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const founder = page.locator(".home-founder-story");
    await expect(founder.locator("img")).toHaveAttribute("src", "/photos/founder-reflection.webp");
    for (const section of await page.locator(".home-founder-story, .home-chapter").all()) {
      const bounds = await section.boundingBox();
      expect(bounds?.x).toBeCloseTo(0, 0);
      expect(bounds?.width).toBeCloseTo(width, 0);
      const background = section.locator("figure, .chapter-visual");
      await expect(background).toHaveCSS("position", "absolute");
      await section.scrollIntoViewIfNeeded();
      await expect.poll(() => background.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(page.locator(".chapter-understanding")).toHaveCSS("color", "rgb(255, 255, 255)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.goto("/about");
  for (const [className, src] of [["biography-gold", "founder-heritage-gold.webp"], ["biography-personal", "founder-personal.webp"]]) {
    const chapter = page.locator(`.${className}`);
    await expect(chapter.locator(".biography-chapter-background")).toHaveCSS("position", "absolute");
    await expect(chapter.locator("img")).toHaveAttribute("src", `/photos/${src}`);
    await chapter.scrollIntoViewIfNeeded();
    await expect.poll(() => chapter.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

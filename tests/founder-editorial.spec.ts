import { expect, test } from "@playwright/test";

test("home profile, compact menu and biography are accessible without hero controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  const founder = page.locator(".home-founder-story");
  await expect(founder.getByRole("link", { name: "Discover the journey" })).toHaveAttribute("href", "/about");
  await page.getByLabel("Toggle navigation").click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu.locator(".cinematic-menu-primary a")).toHaveText(["Founder", "PECTRAN", "Insights", "Focus", "Contact"]);
  for (const name of ["Faith & Convictions", "The Forum", "Search knowledge", "My Library", "Account"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
  }
  for (const name of ["Engineering Library", "Books & Publications", "Research", "The Divine Architecture", "Display preferences"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  await expect(menu.locator(".cinematic-menu-knowledge")).toHaveCount(0);
  await expect(page.locator("footer").getByRole("link", { name: "Engineering Library" })).toHaveAttribute("href", "/engineering");
  await expect(page.locator("footer").getByRole("link", { name: "Books & Publications" })).toHaveAttribute("href", "/books");
  await menu.getByRole("link", { name: "Founder", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.locator(".cinematic-poster")).toBeVisible();
  await expect(page.locator(".builder-cinematic")).toHaveAttribute("data-portrait", "true");
  await expect(page.locator(".cinematic-poster")).toHaveCSS("filter", "none");
  await expect(page.locator(".cinematic-video")).toHaveCount(0);
  await expect(page.locator(".biography-introduction")).toBeVisible();
  await expect(page.locator(".biography-journey-portrait")).toBeVisible();
  await expect(page.locator(".biography-faith-copy")).toBeVisible();
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("white knowledge and publishing surfaces retain contrast in dark appearance", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/discover");
  await expect(page.locator(".knowledge-directory-search")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByRole("searchbox", { name: "Search knowledge", exact: true })).toHaveCSS("color", "rgb(23, 27, 28)");
  await page.goto("/books");
  await expect(page.locator("#publication-catalogue")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("EJ-006A: founder follows architecture film and practical journeys use registered routes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const sections = page.locator(".home-experience > section");
    await expect(sections.nth(0)).toHaveClass(/builder-hero/u);
    await expect(sections.nth(1)).toHaveClass("home-founder-story");
    await expect(sections.nth(2)).toHaveClass("home-principle-strip");
    await expect(sections.nth(3)).toHaveClass("home-pathways");
    await expect(sections.nth(4)).toHaveClass(/chapter-enterprise/u);
    await expect(page.locator(".builder-hero .builder-cinematic")).toHaveAttribute("data-portrait", "false");
    await expect(page.locator(".builder-hero .cinematic-portrait-frame")).toHaveCount(0);
    const hero = page.locator(".builder-hero");
    const heroBounds = await hero.boundingBox();
    const founder = page.locator(".home-founder-story");
    const founderBounds = await founder.boundingBox();
    expect(heroBounds).not.toBeNull();
    expect(founderBounds).not.toBeNull();
    expect(Math.abs((heroBounds?.y ?? 0) + (heroBounds?.height ?? 0) - (founderBounds?.y ?? 0))).toBeLessThanOrEqual(1);
    const portrait = founder.locator("img");
    await portrait.scrollIntoViewIfNeeded();
    await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(portrait).toHaveCSS("filter", "none");
    const pathways = page.getByRole("region", { name: "Ideas deserve to become reality." });
    const routes = ["/collaboration/business", "/engineering", "/collaboration/engineering", "/collaboration/ideas", "/focus", "/collaboration/institutional"];
    await expect(pathways.getByRole("link")).toHaveCount(routes.length);
    await expect(pathways.locator(".home-pathways-intro-copy")).toHaveCSS("color", "rgb(67, 81, 84)");
    await expect(pathways.locator(".home-pathway-description").first()).toHaveCSS("color", "rgb(67, 81, 84)");
    for (const [index, href] of routes.entries()) {
      await expect(pathways.getByRole("link").nth(index)).toHaveAttribute("href", href);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.getByRole("region", { name: "Ideas deserve to become reality." }).getByRole("link", { name: /Start a business/ }).click();
  await expect(page).toHaveURL(/\/collaboration\/business$/u);
  await expect(page.getByRole("heading", { name: "Business partnerships", exact: true })).toBeVisible();
});

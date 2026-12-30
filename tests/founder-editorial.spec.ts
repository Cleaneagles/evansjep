import { navigationDisclosure } from "./helpers/navigation-disclosure";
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
  for (const name of ["Founder", "Insights", "Explore", "Focus", "Display preferences"]) {
    await expect(navigationDisclosure(menu, name)).toBeVisible();
  }
  for (const name of ["PECTRAN", "Contact", "Search knowledge", "My Library", "Account"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
  }
  for (const name of ["Faith & Convictions", "The Forum", "Engineering Library", "Research inquiries"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toHaveCount(0);
  }
  await expect(menu.locator(".cinematic-menu-knowledge")).toHaveCount(0);
  await expect(page.locator("footer").getByRole("link", { name: "Engineering Library" })).toHaveAttribute("href", "/engineering");
  await expect(page.locator("footer").getByRole("link", { name: "Books & Publications" })).toHaveAttribute("href", "/books");
  await navigationDisclosure(menu, "Founder").click();
  await expect(menu.getByRole("link", { name: "Faith & Convictions", exact: true })).toHaveAttribute("href", "/about#faith");
  await menu.getByRole("link", { name: "Biography", exact: true }).click();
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

test("EJ-006A: the architectural opening leads to evidence, founder and practical journeys", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const sections = page.locator(".home-experience > section");
    await expect(sections.nth(0)).toHaveClass(/builder-hero/u);
    await expect(sections.nth(1)).toHaveClass("home-editorial-selection");
    await expect(sections.nth(2)).toHaveClass("home-founder-story");
    await expect(sections.nth(3)).toHaveClass("home-principle-strip");
    await expect(sections.nth(4)).toHaveClass("home-pathways");
    await expect(sections.nth(5)).toHaveClass(/chapter-creation/u);
    await expect(page.locator(".builder-hero .builder-cinematic")).toHaveAttribute("data-portrait", "false");
    await expect(page.locator(".builder-hero .cinematic-portrait-frame")).toHaveCount(0);
    const hero = page.locator(".builder-hero");
    const heroBounds = await hero.boundingBox();
    const founder = page.locator(".home-founder-story");
    const selectionBounds = await page.locator(".home-editorial-selection").boundingBox();
    const founderBounds = await founder.boundingBox();
    expect(heroBounds).not.toBeNull();
    expect(selectionBounds).not.toBeNull();
    expect(founderBounds).not.toBeNull();
    expect(Math.abs((heroBounds?.y ?? 0) + (heroBounds?.height ?? 0) - (selectionBounds?.y ?? 0))).toBeLessThanOrEqual(1);
    expect(Math.abs((selectionBounds?.y ?? 0) + (selectionBounds?.height ?? 0) - (founderBounds?.y ?? 0))).toBeLessThanOrEqual(1);
    const portrait = founder.locator("img");
    await portrait.scrollIntoViewIfNeeded();
    await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(portrait).toHaveCSS("filter", "none");
    await expect(portrait).toHaveAttribute("src", "/photos/founder-reflection.webp");
    const pathways = page.getByRole("region", { name: "What would you like to achieve?" });
    const routes = ["/start/business", "/start/skills", "/start/website", "/start/idea", "/start/product", "/start/organization"];
    await expect(pathways.getByRole("link")).toHaveCount(routes.length);
    await expect(pathways.locator(".home-pathways-intro-copy")).toHaveCSS("color", "rgb(67, 81, 84)");
    await expect(pathways.locator(".home-pathway-description").first()).toHaveCSS("color", "rgb(67, 81, 84)");
    for (const [index, href] of routes.entries()) {
      await expect(pathways.getByRole("link").nth(index)).toHaveAttribute("href", href);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.getByRole("region", { name: "What would you like to achieve?" }).getByRole("link", { name: /Start a business/ }).click();
  await expect(page).toHaveURL(/\/start\/business$/u);
  await expect(page.getByRole("heading", { name: "Start a business", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Explore business collaboration" }).click();
  await expect(page).toHaveURL(/\/collaboration\/business$/u);
  await expect(page.getByRole("heading", { name: "Business partnerships", exact: true })).toBeVisible();
});

test("EJ-006B: portrait biography preserves the approved facts and chapter navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Jonas Evans Ejiofor", exact: true })).toBeVisible();
  await expect(page.locator("#origins")).toContainText("My formative years in Obollo-Afor, Enugu State, Nigeria");
  await expect(page.locator("#origins")).toContainText("eldest of four sons");
  await expect(page.locator("#journey .biography-journey-portrait img")).toHaveAttribute("src", /heritage-seated-original/);
  await expect(page.locator("#faith .biography-portrait img")).toHaveAttribute("alt", /brown traditional attire/);
  await page.getByRole("navigation", { name: "Founder page sections" }).getByRole("link", { name: "Media & press" }).click();
  await expect(page).toHaveURL(/#media$/u);
  await expect(page.locator("#media")).toContainText("approved biography");
});

test("EJ-006B: practical examples and editorial gateways link to existing material", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/pectran");
  await expect(page.locator("#pectran-direction")).toBeVisible();
  await expect(page.locator(".ej-institution-prose p").first()).toHaveCSS("color", "rgb(67, 81, 84)");
  const examples = page.getByRole("region", { name: "Explore applied examples" });
  await expect(examples).toContainText("not institutional case studies or completed client projects");
  await expect(examples.getByRole("link")).toHaveCount(3);
  await expect(examples.getByRole("link", { name: /Define a product/ })).toHaveAttribute("href", "/engineering/product");
  await expect(examples).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(examples.getByRole("link").first()).toHaveCSS("color", "rgb(24, 57, 64)");
  await examples.getByRole("link", { name: /Define a product/ }).click();
  await expect(page).toHaveURL(/\/engineering\/product$/u);
  await page.goto("/thinking");
  const knowledge = page.getByRole("region", { name: "Explore the knowledge library" });
  await expect(knowledge.getByRole("link")).toHaveCount(6);
  await knowledge.getByRole("link", { name: /Engineering Library/ }).click();
  await expect(page).toHaveURL(/\/engineering$/u);
  await expect(page.getByRole("region", { name: "Start where you are." })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search technical lessons" })).toBeVisible();
  await page.goto("/books");
  await expect(page.getByText("No approved publications are available yet.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Explore available knowledge" }).getByRole("link")).toHaveCount(3);
});

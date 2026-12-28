import { expect, test } from "@playwright/test";

test("home profile, expanded menu and biography are accessible without hero controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  const founder = page.locator(".home-founder-story");
  await expect(founder.getByRole("link", { name: "Discover the journey" })).toHaveAttribute("href", "/about");
  await page.getByLabel("Toggle navigation").click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  for (const name of ["Engineering Library", "Books & Publications", "Research", "The Divine Architecture", "Display preferences"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
  }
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

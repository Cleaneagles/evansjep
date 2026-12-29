import { expect, test } from "@playwright/test";

test("EJ-005R: mobile hero and founder story retain readable hierarchy", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Where ideas take shape." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "A life shaped by conviction." })).toBeVisible();
    await expect(page.getByText("Rooted in the values of family, faith and responsibility", { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const hero = page.locator(".home-portrait-copy");
    await expect(hero.getByRole("link", { name: /Find your starting point/ })).toBeVisible();
    await expect(hero.getByRole("link", { name: /Biography/ })).toBeVisible();
  }
});

test("EJ-005R: mobile navigation and biography chapters are accessible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".mobile-nav summary").click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".mobile-nav")).not.toHaveAttribute("open", "");
  await page.goto("/about");
  await expect(page.getByRole("navigation", { name: "Founder page sections" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The journey of becoming." })).toBeVisible();
});

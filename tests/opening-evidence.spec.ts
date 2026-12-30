import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the opening is concise, distinct and immediately leads to working evidence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const hero = page.locator(".ej-opening");
    await expect(hero.getByRole("heading", { name: "Where ideas take shape." })).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole("link", { name: "Find your starting point" })).toHaveAttribute("href", "#start-here");
    await expect(hero.getByRole("searchbox")).toHaveCount(0);
    await expect(hero.locator(".ej-opening-visual .cinematic-poster")).toBeVisible();
    await expect(page.locator(".home-editorial-selection")).toBeInViewport();
    await expect(hero).toHaveCSS("background-color", "rgb(255, 255, 255)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const demo = page.getByRole("group", { name: "Try a sample storefront" });
  const add = demo.getByRole("button", { name: "Add notebook to sample basket" });
  const remove = demo.getByRole("button", { name: "Remove notebook from sample basket" });
  await expect(remove).toBeDisabled();
  await add.click();
  await add.click();
  await expect(demo.getByRole("status")).toHaveText("Subtotal (2) ₦7,000");
  for (let i = 2; i < 9; i++) await add.click();
  await expect(add).toBeDisabled();
  await remove.click();
  await expect(demo.getByRole("status")).toHaveText("Subtotal (8) ₦28,000");
  await page.reload();
  await expect(demo.getByRole("status")).toHaveText("Subtotal (0) ₦0");
  await expect(page.getByRole("link", { name: "Open the full example" })).toHaveAttribute("href", "/engineering/storefront");
  const result = await new AxeBuilder({ page }).include(".ej-opening").include(".home-editorial-selection")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations).toEqual([]);
});

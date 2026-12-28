import { expect, test } from "@playwright/test";

test("signature header action and mark fit without overlap, and the action opens discovery", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  for (const width of [320, 390, 768, 1024, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const header = page.locator(".masthead");
    const brand = header.getByRole("link", { name: "Evans Jep home" });
    const cta = header.getByRole("link", { name: "Explore the knowledge platform" });
    await expect(brand).toBeVisible();
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "/discover");
    const brandBounds = await brand.boundingBox();
    const ctaBounds = await cta.boundingBox();
    expect(brandBounds).not.toBeNull();
    expect(ctaBounds).not.toBeNull();
    expect((brandBounds?.x ?? 0) + (brandBounds?.width ?? 0)).toBeLessThanOrEqual(ctaBounds?.x ?? 0);
    expect(ctaBounds?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width <= 1024) {
      const menu = header.getByLabel("Toggle navigation");
      const menuBounds = await menu.boundingBox();
      expect(menuBounds).not.toBeNull();
      expect((ctaBounds?.x ?? 0) + (ctaBounds?.width ?? 0)).toBeLessThanOrEqual(menuBounds?.x ?? 0);
    }
  }
  await page.getByRole("link", { name: "Explore the knowledge platform" }).click();
  await expect(page).toHaveURL(/\/discover$/u);
  await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();
});

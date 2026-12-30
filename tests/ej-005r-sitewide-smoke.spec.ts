import { expect, test } from "@playwright/test";

const publicRoutes = [
  "/", "/about", "/principles", "/pectran", "/focus", "/thinking",
  "/research", "/engineering", "/books", "/discover", "/community",
  "/my-library", "/collaboration", "/contact", "/media",
  "/divine-architecture", "/privacy", "/accessibility",
] as const;

for (const route of publicRoutes) {
  test(`EJ-005R public route renders without horizontal overflow: ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(response?.status(), `${route} HTTP status`).toBeLessThan(400);
    await expect(page.locator("main").first()).toBeVisible();
    await expect(page.locator("h1").first()).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(dimensions.document, `${route} horizontal overflow`).toBeLessThanOrEqual(dimensions.viewport + 1);
  });
}

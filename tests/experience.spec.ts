import { expect, test } from "@playwright/test";

test("editorial directories adapt without horizontal overflow", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    for (const route of ["/thinking", "/research", "/focus", "/about", "/pectran", "/engineering", "/books"]) {
      await page.goto(route);
      const gateway = ["/thinking", "/pectran", "/engineering", "/books"].includes(route);
      const directory = page.locator(gateway ? ".ej-gateway-list" : ".experience-directory").first();
      await expect(directory).toBeVisible();
      const columns = await directory.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
      expect(columns, route + " at " + width).toBe(width > 800 ? 2 : 1);
      const link = directory.locator("a").first();
      if (gateway) {
        expect(await link.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      } else {
        await expect(link).toHaveCSS("min-height", "44px");
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route + " at " + width).toBe(width);
    }
  }
});

test("mobile section navigation has labelled tools, active state and a canonical founder link", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/my-library");
  const toggle = page.getByLabel("Toggle navigation");
  await toggle.click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu.getByRole("link", { name: "My Library", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(menu.getByRole("link", { name: "Search knowledge", exact: true })).toContainText("Search");
  await expect(menu.getByRole("link", { name: "Faith & Convictions", exact: true })).toHaveAttribute("href", "/about#faith");
  await menu.getByRole("link", { name: "My Library", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(menu).not.toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole("navigation", { name: "Primary", exact: true }).getByRole("link", { name: "Library", exact: true })).toHaveAttribute("aria-current", "page");
});

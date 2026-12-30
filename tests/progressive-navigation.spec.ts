import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const sections = [
  ["Founder", "Biography", "/about"],
  ["Insights", "Research inquiries", "/research"],
  ["Explore", "Engineering Library", "/engineering"],
  ["Focus", "Professional services", "/services"],
] as const;

test("category panels replace the root list without navigation, and return within the same menu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const origin = page.url();
    const toggle = page.getByLabel("Toggle navigation");
    await toggle.click();
    const menu = page.getByRole("navigation", { name: "Mobile navigation" });
    for (const [category, label, href] of sections) {
      const section = menu.getByRole("button", { name: category, exact: true });
      await section.click();
      await expect(menu.getByRole("button", { name: "All navigation", exact: true })).toBeVisible();
      await expect(menu.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
      await expect(menu.getByRole("link", { name: "PECTRAN", exact: true })).toHaveCount(0);
      await expect(menu.getByRole("link", { name: "My Library", exact: true })).toBeVisible();
      await expect(menu.locator(".ej-nav-group[open]")).toHaveCount(1);
      expect(page.url()).toBe(origin);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const bounds = await menu.boundingBox();
      expect(bounds).not.toBeNull();
      expect((bounds?.x ?? -1)).toBeGreaterThanOrEqual(0);
      expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(width + 1);
      await menu.getByRole("button", { name: "All navigation", exact: true }).click();
      await expect(section).toBeVisible();
    }
    await menu.getByRole("button", { name: "Display preferences", exact: true }).click();
    await expect(menu.getByLabel("Appearance", { exact: true })).toBeVisible();
    await expect(menu.getByLabel("Background motion", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await expect(menu.getByRole("button", { name: "Founder", exact: true })).toBeVisible();
    await expect(menu.locator(".ej-nav-group[open]")).toHaveCount(0);
  }
});

test("keyboard users can enter, return, dismiss and follow real destinations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("Toggle navigation").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu.getByRole("button", { name: "Founder", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(menu.getByRole("button", { name: "All navigation", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Biography", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect(menu.getByRole("button", { name: "Founder", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await menu.getByRole("link", { name: "Biography", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.locator("details.mobile-nav")).not.toHaveAttribute("open", "");
});

test("the navigation works without JavaScript using native nested disclosures", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.getByLabel("Toggle navigation").click();
    const menu = page.getByRole("navigation", { name: "Mobile navigation" });
    await menu.getByRole("button", { name: "Explore", exact: true }).click();
    await expect(menu.getByRole("link", { name: "Engineering Library", exact: true })).toBeVisible();
    await menu.getByRole("button", { name: "All navigation", exact: true }).click();
    await expect(menu.getByRole("button", { name: "Explore", exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("open navigation and all category views satisfy automated accessibility checks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByLabel("Toggle navigation").click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  for (const category of ["Founder", "Insights", "Explore", "Focus", "Display preferences"]) {
    const result = await new AxeBuilder({ page }).include(".masthead").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations, category + " root").toEqual([]);
    await menu.getByRole("button", { name: category, exact: true }).click();
    const section = await new AxeBuilder({ page }).include(".masthead").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(section.violations, category).toEqual([]);
    await menu.getByRole("button", { name: "All navigation", exact: true }).click();
  }
});

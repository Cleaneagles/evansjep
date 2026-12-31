import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("official email is available without enabling the website contact form", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/contact");
    const channel = page.getByRole("region", { name: "Email Evans Jep" });
    const email = channel.getByRole("link", { name: "hello@evansjep.com", exact: true });
    await expect(email).toBeVisible();
    await expect(email).toHaveAttribute("href", "mailto:hello@evansjep.com");
    await expect(channel).toContainText("You decide whether to send the message");
    await email.focus();
    await expect(email).toBeFocused();
    await expect(page.getByRole("button", { name: "Send message" })).toHaveCount(0);
    await expect(page.locator(".home-directory")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const result = await new AxeBuilder({ page }).include('[aria-labelledby="official-correspondence"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations).toEqual([]);
  }
  await page.goto("/pectran");
  await expect(page.locator('a[href="mailto:hello@evansjep.com"]')).toHaveCount(0);
  await page.goto("/privacy");
  await expect(page.getByText("Direct email links open your email application.", { exact: false })).toBeVisible();
});

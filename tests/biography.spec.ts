import { expect, test } from "@playwright/test";

test("the approved biography is unified, readable and linked from public media", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A life entrusted with purpose.");
  await expect(page.locator("#biography")).toContainText("Jonas Evans Ejiofor");
  await expect(page.locator(".heritage-meaning")).toContainText("P — Purpose");
  await page.getByRole("navigation", { name: "Founder page sections" }).getByRole("link", { name: "The journey" }).click();
  await expect(page).toHaveURL(/#journey$/u);
  await expect(page.locator("#education")).toContainText("Peaceland University");
  await expect(page.locator("#faith")).toContainText("Apostle Joshua Selman");
  await expect(page.locator("#faith")).toContainText("Prophet Joshua Ohanyee");
  await expect(page.locator("#office")).toContainText("PECTRAN");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/date of birth|born on|Clesla/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.goto("/media");
  await expect(page.getByRole("region", { name: "Biography", exact: true })).toContainText("Jonas Evans Ejiofor");
  await page.getByRole("link", { name: "Read the biography" }).click();
  await expect(page).toHaveURL(/\/about$/u);
});

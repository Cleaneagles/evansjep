import { expect, test } from "@playwright/test";

test("public discovery supports paginated and shareable filtering", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/discover?source=scripture&sort=title");
  const results = page.locator(".knowledge-directory-results > li");
  await expect(results).toHaveCount(12);
  const first = await results.first().innerText();
  await page.getByRole("navigation", { name: "Search results pages" }).getByRole("link", { name: "Next" }).click();
  await expect(page).toHaveURL(/source=scripture&sort=title&page=2$/);
  await expect(page.getByLabel("Resource type")).toHaveValue("scripture");
  await expect(page.getByLabel("Sort by")).toHaveValue("title");
  expect(await results.first().innerText()).not.toBe(first);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("navigation", { name: "Search results pages" }).getByRole("link", { name: "Previous" }).click();
  await expect(page).toHaveURL(/source=scripture&sort=title$/);
  await expect(results.first()).toHaveText(first, { useInnerText: true });
  await page.goto("/archive");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Living Knowledge Archive");
  await expect(page.getByText("No approved publication records have been released yet.")).toBeVisible();
  await expect(page.locator(".knowledge-directory-results")).toHaveCount(0);
});

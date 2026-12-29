import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("five homepage chapters demonstrate practical work before the destination CTA", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const chapters = [
      [".chapter-creation", "/engineering/storefront", "/engineering"],
      [".chapter-focus", "/engineering/agents", "/focus"],
      [".chapter-understanding", "/journeys", "/discover"],
      [".chapter-enterprise", "/pectran#pectran-method", "/pectran"],
      [".chapter-contemplation", "/engineering/research", "/thinking"],
    ];
    for (const [selector, evidence, destination] of chapters) {
      const chapter = page.locator(selector);
      await expect(chapter.locator(".chapter-evidence-link")).toHaveAttribute("href", evidence);
      await expect(chapter.locator(".home-chapter-action a")).toHaveAttribute("href", destination);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  const shop = page.locator(".chapter-creation .ej-storefront");
  await shop.getByRole("button", { name: "Add Studio notebook" }).click();
  await shop.getByRole("button", { name: "Add Everyday canvas tote" }).click();
  await expect(shop.getByRole("status")).toHaveText("Subtotal (2): ₦9,500");
  await shop.getByRole("button", { name: "Remove Studio notebook" }).click();
  await expect(shop.getByRole("status")).toHaveText("Subtotal (1): ₦6,000");
  await shop.getByRole("button", { name: "Clear bag" }).click();
  await expect(shop.getByRole("status")).toHaveText("Subtotal (0): ₦0");
  const policy = page.locator(".chapter-focus .ej-policy-preview");
  await policy.getByRole("radio", { name: "Change a record without approval" }).check();
  await expect(policy.getByRole("status")).toContainText("Awaiting approval");
  await policy.getByRole("radio", { name: "Approved action outside scope" }).check();
  await expect(policy.getByRole("status")).toContainText("Denied");
  await page.locator(".chapter-creation .chapter-evidence-link").click();
  await expect(page).toHaveURL(/\/engineering\/storefront$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Build an online store template");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the HTML starter" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("evans-jep-storefront-starter.html");
  const source = await readFile(await download.path(), "utf8");
  const offline = await page.context().newPage();
  try {
    await offline.setContent(source);
    await offline.getByRole("button", { name: "Add Studio notebook" }).click();
    await expect(offline.locator("#summary")).toHaveText("Subtotal (1): ₦3,500");
  } finally {
    await offline.close();
  }
});

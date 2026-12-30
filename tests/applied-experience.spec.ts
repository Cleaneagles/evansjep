import { expect, test } from "@playwright/test";

test("applied learning is reachable on narrow phones and works without live services", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/engineering/storefront");
  const opening = page.locator(".ej-lesson-opening");
  await expect(opening.getByRole("heading", { level: 1 })).toHaveText("Build an online store template");
  await opening.getByRole("link", { name: "Try the demonstration" }).click();
  await expect(page).toHaveURL(/#lesson-demonstration$/);
  const shop = page.locator("#storefront-template .ej-storefront");
  await shop.getByRole("button", { name: "Add Studio notebook" }).click();
  await expect(shop.getByRole("status")).toHaveText("Subtotal (1): ₦3,500");
  expect(await page.locator("#lesson-demonstration").evaluate(element => element.getBoundingClientRect().top + window.scrollY)).toBeLessThan(await page.locator("#lesson-principle").evaluate(element => element.getBoundingClientRect().top + window.scrollY));
  await expect(page.getByRole("heading", { name: "Prerequisites" })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  await page.goto("/engineering/product");
  const brief = page.locator(".ej-brief-check");
  await expect(brief.getByRole("status")).toContainText("0 of 4");
  for (const check of await brief.getByRole("checkbox").all()) await check.check();
  await expect(brief.getByRole("status")).toContainText("Ready for a practice test.");
  await brief.getByRole("button", { name: "Reset" }).click();
  await expect(brief.getByRole("status")).toContainText("0 of 4");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("knowledge destinations connect examples to the relevant available resources", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const destinations = [
    ["/engineering", "/engineering/storefront"],
    ["/discover", "/studio/website"],
    ["/pectran", "/engineering/product"],
    ["/thinking", "/engineering/research"],
    ["/studio", "/engineering/storefront"],
  ];
  for (const [route, target] of destinations) {
    await page.goto(route);
    await expect(page.locator(`.ej-applied-surface a[href="${target}"]`)).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  await page.goto("/focus");
  const policy = page.locator(".ej-policy-preview");
  await policy.getByRole("radio", { name: "Approved action outside scope" }).check();
  await expect(policy.getByRole("status")).toContainText("Denied");
});

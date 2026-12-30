import { expect, test } from "@playwright/test";

const origin = process.env.EJ_CANONICAL_ORIGIN || "https://evansjep.vercel.app";

test("the homepage offers visible direct pathways and is the only site-directory footer", async ({ page }) => {
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const beginning = page.getByRole("complementary", { name: "Begin exploring" });
    await expect(beginning.getByRole("link", { name: "Learn a concept" })).toHaveAttribute("href", "/engineering");
    await expect(beginning.getByRole("link", { name: "Practice a skill" })).toHaveAttribute("href", "/studio");
    await expect(beginning.getByRole("link", { name: "Investigate a question" })).toHaveAttribute("href", "/research");
    await expect(beginning.getByRole("link", { name: "Get professional project support" })).toHaveAttribute("href", "/services");
    const commercial = page.getByRole("complementary", { name: "Build with professional support." });
    await expect(commercial.getByRole("link", { name: "Explore all six services" })).toHaveAttribute("href", "/services");
    for (const id of ["websites", "commerce", "products"]) {
      await expect(commercial.locator(`a[href="/services/${id}"]`)).toHaveCount(1);
    }
    await expect(page.locator(".home-directory")).toHaveCount(1);
    await expect(page.locator(".page-finale")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Evans Jep home" })).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  for (const [path, heading] of [
    ["/about", "Let understanding become action."],
    ["/pectran", "Give an idea a foundation."],
    ["/engineering/architecture", "Learn it. Explain it. Apply it."],
    ["/start/business", "A small step is still progress."],
    ["/studio/website", "Make your learning visible."],
    ["/research", "Make curiosity testable."],
  ]) {
    await page.goto(path);
    await expect(page.locator(".home-directory")).toHaveCount(0);
    await expect(page.getByRole("region", { name: heading })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Continue from this page" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Share this page" })).toBeVisible();
  }
  for (const path of ["/account", "/my-library", "/engineering/not-a-real-lesson", "/contact"]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Share this page" })).toHaveCount(0);
    await expect(page.locator(".home-directory")).toHaveCount(0);
  }
});

test("native share and clipboard use canonical public paths; denied clipboard supplies a manual fallback", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: async (data: ShareData) => {
      sessionStorage.setItem("test-share-url", data.url ?? "");
    } });
    Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (url: string) => { sessionStorage.setItem("test-copy-url", url); },
    } });
  });
  await page.goto("/discover?q=synthetic-private-query&source=all");
  await page.getByRole("button", { name: "Share this page" }).click();
  expect(await page.evaluate(() => sessionStorage.getItem("test-share-url"))).toBe(origin + "/discover");
  await page.getByRole("button", { name: "Copy link" }).click();
  expect(await page.evaluate(() => sessionStorage.getItem("test-copy-url"))).toBe(origin + "/discover");
  await page.goto("/engineering/architecture");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async () => { throw new Error("Synthetic browser denial"); },
    } });
  });
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByRole("textbox", { name: "Public link" })).toHaveValue(origin + "/engineering/architecture");
  await expect(page.getByText("Copy the public link below.")).toBeVisible();
});

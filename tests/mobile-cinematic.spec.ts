import { expect, test } from "@playwright/test";

test("homepage chapter photos have their own unobscured responsive area", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const chapters = page.locator(".home-chapter");
    await expect(chapters).toHaveCount(5);
    for (const chapter of await chapters.all()) {
      await expect(chapter).toHaveCSS("background-image", "none");
      const image = chapter.locator(".chapter-visual img");
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
      const bounds = await image.boundingBox();
      expect(bounds?.width).toBeGreaterThan(200);
      expect(bounds?.height).toBeGreaterThan(100);
      await expect(image).toHaveCSS("object-fit", "cover");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width === 390) {
      const footer = page.locator("footer");
      const knowledge = footer.getByRole("navigation", { name: "Knowledge and community" });
      await expect(knowledge).toHaveCSS("grid-column-start", "1");
      await expect(knowledge).toHaveCSS("grid-column-end", "-1");
      expect(await knowledge.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(" ").length)).toBe(2);
    }
    await page.getByLabel("Appearance", { exact: true }).selectOption("light");
    await expect(page.locator(".chapter-creation")).toHaveCSS("background-color", "rgb(244, 243, 239)");
    await page.getByLabel("Appearance", { exact: true }).selectOption("dark");
    await expect(page.locator(".chapter-creation")).toHaveCSS("background-color", "rgb(41, 52, 60)");
    await page.getByLabel("Appearance", { exact: true }).selectOption("system");
  }
});

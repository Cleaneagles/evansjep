import { navigationDisclosure } from "./helpers/navigation-disclosure";
import { expect, test } from "@playwright/test";

test("homepage chapter photos form responsive environmental backgrounds", async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const chapters = page.locator(".home-chapter");
    await expect(chapters).toHaveCount(5);
    for (const chapter of await chapters.all()) {
      await expect(chapter).toHaveCSS("background-image", "none");
      await expect(chapter.locator(".chapter-visual")).toHaveCSS("position", "absolute");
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
    await page.getByLabel("Toggle navigation").click();
    await navigationDisclosure(page, "Display preferences").click();
    await page.getByLabel("Appearance", { exact: true }).selectOption("light");
    await expect(page.locator(".chapter-creation")).toHaveCSS("background-color", "rgb(17, 21, 25)");
    await page.getByLabel("Appearance", { exact: true }).selectOption("dark");
    await expect(page.locator(".chapter-creation")).toHaveCSS("background-color", "rgb(17, 21, 25)");
    await page.getByLabel("Appearance", { exact: true }).selectOption("system");
  }
});

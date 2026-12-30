import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const profiles = [
  ["GitHub", "https://github.com/evansjep"],
  ["YouTube", "https://www.youtube.com/@realevansjep"],
  ["TikTok", "https://www.tiktok.com/@evansjep"],
  ["Reddit", "https://www.reddit.com/user/evansjep/"],
] as const;

test("homepage and founder page expose the same four profile links; pending platforms remain absent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/about"]) {
    await page.goto(route);
    const group = page.getByRole("navigation", { name: "Official profiles" });
    await expect(group).toHaveCount(1);
    await expect(group.getByRole("link")).toHaveCount(profiles.length);
    for (const [name, href] of profiles) {
      const link = group.getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("rel", "noreferrer");
      await expect(link).not.toHaveAttribute("target", "_blank");
    }
    await expect(page.locator(".home-directory")).toHaveCount(route === "/" ? 1 : 0);
  }

  await page.goto("/");
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  const person = jsonLd.map((json) => JSON.parse(json)).find((value) => value["@type"] === "Person");
  expect(person?.sameAs).toEqual(profiles.map(([, href]) => href));

  for (const route of ["/contact", "/pectran"]) {
    await page.goto(route);
    await expect(page.getByRole("navigation", { name: "Official profiles" })).toHaveCount(0);
    await expect(page.locator(".home-directory")).toHaveCount(0);
  }
});

test("profile groups are accessible and fit small screens in both appearances", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const route of ["/", "/about"]) {
      await page.goto(route);
      const group = page.getByRole("navigation", { name: "Official profiles" });
      await group.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      for (const link of await group.getByRole("link").all()) {
        const rect = await link.boundingBox();
        expect(rect?.height).toBeGreaterThanOrEqual(44);
        await link.focus();
        await expect(link).toBeFocused();
      }
      const result = await new AxeBuilder({ page }).include(".ej-profile-links").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations, `${route} ${colorScheme}`).toEqual([]);
    }
  }
});

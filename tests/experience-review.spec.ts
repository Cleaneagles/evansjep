import { navigationDisclosure } from "./helpers/navigation-disclosure";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/", "/start", "/start/business", "/about", "/founder", "/enterprise", "/impact", "/pectran",
  "/thinking", "/focus", "/faith", "/contact", "/discover", "/atlas",
  "/archive", "/journeys", "/engineering", "/engineering/architecture",
  "/engineering/agents", "/research", "/books", "/community",
  "/collaboration", "/my-library", "/account", "/divine-architecture",
  "/divine-architecture/creation", "/divine-architecture/created-in-his-image",
  "/divine-architecture/pillars", "/divine-architecture/reflections",
  "/divine-architecture/studies", "/divine-architecture/laboratory",
  "/my-word", "/my-word/2027", "/principles", "/media", "/privacy", "/accessibility",
];

for (const width of [320, 375, 390, 768, 1024, 1363]) {
  test(`review surfaces reflow at ${width}px`, async ({ page }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      const dimensions = await page.evaluate(() => ({
        actual: document.documentElement.scrollWidth,
        available: document.documentElement.clientWidth,
      }));
      expect(dimensions.actual, route).toBeLessThanOrEqual(dimensions.available + 1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });
}

test("hero navigation is readable, and background motion can be disabled with a keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1363, height: 936 });
  await page.goto("/");
  const header = page.locator(".masthead");
  await expect(header).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(header.getByRole("link", { name: "Founder", exact: true })).toHaveCSS("color", "rgb(23, 27, 28)");
  await page.getByLabel("Toggle navigation").click();
  await navigationDisclosure(page, "Display preferences").click();
  const preference = page.getByLabel("Background motion", { exact: true });
  await preference.focus();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(preference).toHaveValue("off");
  await expect(page.locator(".cinematic-video")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("video")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".cinematic-video")).toHaveCount(0);
  await page.reload();
  await page.getByLabel("Toggle navigation").click();
  await navigationDisclosure(page, "Display preferences").click();
  await expect(preference).toHaveValue("off");
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  await preference.selectOption("system");
  await expect(page.locator(".builder-hero .builder-cinematic")).toHaveAttribute("data-motion", "on");
});

test("review journeys remain truthful and keyboard-accessible in both appearances", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const route of ["/books", "/community", "/my-library", "/account"]) {
      await page.goto(route);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(result.violations, `${route} ${colorScheme}`).toEqual([]);
    }
  }
  await page.goto("/books");
  await expect(page.getByText("No approved publications are available yet.")).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Explore available knowledge" })).toBeVisible();
  await page.goto("/community");
  await expect(page.getByText(/Community participation is not yet open/)).toBeVisible();
  await page.goto("/account");
  await expect(page.getByText("Member account services are not available yet.")).toBeVisible();
});

test("scroll rhythm is progressive and respects motion preference", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".masthead")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const target = page.locator(".chapter-enterprise .home-section-intro");
  await expect(page.locator("html")).toHaveAttribute("data-ej-motion", "on");
  const image = page.locator(".chapter-enterprise .chapter-visual img");
  if (await page.evaluate(() => CSS.supports("animation-timeline: view()") && CSS.supports("view-timeline-name: --ej-chapter"))) {
    await expect(image).toHaveCSS("animation-name", "ej-chapter-drift");
  }
  await expect(target).toHaveCSS("opacity", "1");
  await expect(target).toHaveAttribute("data-ej-reveal", "pending");
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveAttribute("data-ej-reveal", "entered");
  await expect(target).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveAttribute("data-ej-motion", "on");
  await expect(image).toHaveCSS("animation-name", "none");
  await expect(target).not.toHaveAttribute("data-ej-reveal", "entered");
  await expect(target).toHaveCSS("animation-name", "none");
  await page.goto("/books");
  await expect(page.locator(".masthead")).toHaveCSS("background-color", "rgb(12, 14, 13)");
  await expect(page.locator(".environment-hero")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Explore available knowledge" })).toBeVisible();
});

test("no JavaScript is needed to read the initial and below-fold content", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const heading = page.locator(".chapter-enterprise h2");
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toHaveCSS("opacity", "1");
    await expect(heading).toBeInViewport();
  } finally {
    await context.close();
  }
});


test("the Founder hub presents the Builder identity and working method", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText("Builder.", { exact: true })).toBeVisible();
  const sections = page.getByRole("navigation", { name: "Founder page sections" });
  await sections.getByRole("link", { name: "Operating model" }).click();
  await expect(page).toHaveURL(/#method$/u);
  await expect(page.locator("#method ol li")).toHaveCount(6);
  await expect(page.locator("#office")).toContainText("PECTRAN");
});

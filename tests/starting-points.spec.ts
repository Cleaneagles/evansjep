import { navigationDisclosure } from "./helpers/navigation-disclosure";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ids = ["business", "skills", "website", "idea", "product", "organization"];

test("starting points lead to complete, useful mobile roadmaps and valid resource links", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  await page.getByLabel("Toggle navigation").click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await navigationDisclosure(menu, "Explore").click();
  await menu.getByRole("link", { name: "Starting points", exact: true }).click();
  await expect(page).toHaveURL(/\/start$/u);
  const directory = page.getByRole("list", { name: "Choose a starting point" });
  await expect(directory.getByRole("link")).toHaveCount(6);
  for (const id of ids) {
    await page.goto(`/start/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const plan = page.getByRole("list", { name: "Your roadmap" });
    await expect(plan.getByRole("checkbox")).toHaveCount(4);
    await expect(plan.getByText("What to prepare")).toHaveCount(4);
    await expect(page.getByRole("progressbar", { name: "Roadmap completion" })).toHaveAttribute("max", "4");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const internal = await page.locator("main a[href^='/']").evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")));
    for (const href of new Set(internal)) if (href) expect((await request.get(href)).ok(), href).toBeTruthy();
  }
  expect((await request.get("/start/invalid")).status()).toBe(404);
});

test("roadmap progress persists by goal, appears in My Library, and can be reset without server data", async ({ page }) => {
  await page.goto("/start/business");
  await page.getByRole("checkbox", { name: "Mark complete: Define the opportunity" }).check();
  await expect(page.getByText("1 of 4 stages complete", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Mark complete: Define the opportunity" })).toBeChecked();
  await page.goto("/start/skills");
  await expect(page.getByText("0 of 4 stages complete", { exact: true })).toBeVisible();
  await page.getByRole("checkbox", { name: "Mark complete: Assess your starting point" }).check();
  await page.goto("/my-library");
  const roadmaps = page.getByRole("region", { name: "Your starting-point roadmaps" });
  await expect(roadmaps.getByRole("link", { name: "Start a business" })).toBeVisible();
  await expect(roadmaps.getByRole("link", { name: "Develop digital skills" })).toBeVisible();
  await roadmaps.getByRole("link", { name: "Start a business" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download worksheet" }).click();
  expect((await download).suggestedFilename()).toBe("evans-jep-business-worksheet.txt");
  await page.getByRole("button", { name: "Reset this roadmap" }).click();
  await expect(page.getByText("0 of 4 stages complete", { exact: true })).toBeVisible();
  await page.goto("/my-library");
  await expect(roadmaps.getByRole("link", { name: "Start a business" })).toHaveCount(0);
  await expect(roadmaps.getByRole("link", { name: "Develop digital skills" })).toBeVisible();
});

test("roadmap surfaces have no axe findings in light or dark appearance", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const route of ["/start", "/start/product"]) {
      await page.goto(route);
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations, `${route} ${colorScheme}`).toEqual([]);
    }
  }
});

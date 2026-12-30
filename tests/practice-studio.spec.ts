import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ids = ["skills", "business", "website", "idea", "product", "organization"];

test("practice projects are reachable from each roadmap, mobile friendly, searchable and indexed", async ({ page, request }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/studio");
  await expect(page.getByRole("list", { name: "Practice projects" }).getByRole("link")).toHaveCount(6);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const id of ids) {
    await page.goto(`/start/${id}`);
    await page.getByRole("link", { name: "Open the practice project" }).click();
    await expect(page).toHaveURL(new RegExp(`/studio/${id}$`, "u"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator("main textarea")).toHaveCount(4);
    await expect(page.getByRole("radio")).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(sitemap).toContain(`/studio/${id}</loc>`);
    const links = await page.locator("main a[href^='/']").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    for (const href of new Set(links)) if (href) expect((await request.get(href)).ok(), href).toBeTruthy();
  }
  await page.goto("/discover?q=validate+a+business+offer");
  await expect(page.getByRole("link", { name: "Validate a business offer", exact: true })).toHaveAttribute("href", "/studio/business");
});

test("business offer calculator updates from hypothetical amounts and rejects invalid inputs", async ({ page }) => {
  await page.goto("/studio/business");
  const calc = page.getByRole("region", { name: "Explore the economics of an offer." });
  await expect(calc.getByText("12 units", { exact: true })).toBeVisible();
  await expect(calc.getByText("NGN 20,000.00", { exact: true })).toBeVisible();
  await calc.getByLabel("Price per sale").fill("2500");
  await expect(calc.getByText("Not achievable at this contribution", { exact: true })).toBeVisible();
  await expect(calc.locator("dl > div").filter({ hasText: "Estimated result" })).toContainText(/30,000\.00/u);
  await calc.getByLabel("Price per sale").fill("invalid");
  await expect(calc.getByText("Enter non-negative amounts", { exact: false })).toBeVisible();
  await calc.getByLabel("Price per sale").fill("5000");
  await calc.getByLabel("Currency").selectOption("USD");
  await expect(calc.getByText("USD 20,000.00", { exact: true })).toBeVisible();
});

test("brief, self-check, browser completion, privacy boundary and reset function", async ({ page }) => {
  await page.goto("/studio/skills");
  const first = page.getByLabel("Capability to demonstrate");
  await first.fill("Synthetic personal practice task");
  await page.getByRole("button", { name: "Use sample answers" }).click();
  await expect(first).toHaveValue("Synthetic personal practice task");
  await expect(page.getByRole("button", { name: "Mark project complete" })).toBeDisabled();
  await page.getByRole("radio", { name: "A list of videos watched" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Not quite.", { exact: false })).toBeVisible();
  await page.getByRole("radio", { name: "A small working feature with explained tests and limitations" }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Correct.", { exact: true })).toBeVisible();
  const criteria = page.getByRole("group", { name: "Review your draft against these criteria." });
  for (const checkbox of await criteria.getByRole("checkbox").all()) await checkbox.check();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download practice brief" }).click();
  expect((await download).suggestedFilename()).toBe("evans-jep-skills-practice-brief.txt");
  await page.getByRole("button", { name: "Mark project complete" }).click();
  await expect(page.getByRole("heading", { name: "Project marked self-reviewed." })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ej-studio-completed-v1"))).toBe('["skills"]');
  await page.reload();
  await expect(first).toHaveValue("");
  await expect(page.getByRole("heading", { name: "Project marked self-reviewed." })).toBeVisible();
  await page.goto("/my-library");
  const library = page.getByRole("region", { name: "Your completed practice projects" });
  await expect(library.getByRole("link", { name: "Develop a digital skills portfolio" })).toBeVisible();
  await library.getByRole("link", { name: "Develop a digital skills portfolio" }).click();
  await page.getByRole("button", { name: "Remove completion marker" }).click();
  await page.goto("/my-library");
  await expect(library.getByText("No practice projects marked complete yet.")).toBeVisible();
});

test("studio surfaces meet automated light and dark accessibility checks", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const route of ["/studio", "/studio/business", "/studio/product"]) {
      await page.goto(route);
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations, `${route} ${colorScheme}`).toEqual([]);
    }
  }
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("founder and client can complete the sample enquiry, revision, and delivery workflow", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("link", { name: "Explore the project workspace" }).click();
  await expect(page).toHaveURL(/\/client-workspace$/u);
  await expect(page.getByRole("heading", { name: "Project workspace." })).toBeVisible();
  await expect(page.getByRole("button", { name: /School information website/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Community services website/ })).toHaveCount(0);
  await expect(page.getByText("Founder-only note (sample)")).toHaveCount(0);
  await page.getByRole("button", { name: "Founder dashboard" }).click();
  await expect(page.getByRole("region", { name: "Sample portfolio" })).toBeVisible();
  await page.getByRole("button", { name: "Begin review" }).click();
  await page.getByRole("button", { name: "Prepare proposal" }).click();
  await page.getByRole("button", { name: "Create sample proposal" }).click();
  await expect(page.getByRole("heading", { name: "Proposal · Version 1" })).toBeVisible();
  await page.getByRole("button", { name: "Client workspace" }).click();
  await expect(page.getByText("No sample proposal has been shared yet.")).toBeVisible();
  await page.getByRole("button", { name: "Founder dashboard" }).click();
  await page.getByRole("button", { name: "Share sample proposal" }).click();
  await page.getByRole("button", { name: "Client workspace" }).click();
  await expect(page.getByRole("heading", { name: "Proposal · Version 1" })).toBeVisible();
  await page.getByRole("button", { name: "Request sample revision" }).click();
  await page.getByRole("button", { name: "Founder dashboard" }).click();
  await page.getByLabel("Sample scope option").selectOption("expanded");
  await page.getByRole("button", { name: "Create sample proposal" }).click();
  await expect(page.getByRole("heading", { name: "Proposal · Version 2" })).toBeVisible();
  await page.getByRole("button", { name: "Share sample proposal" }).click();
  await page.getByRole("button", { name: "Client workspace" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download sample proposal" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("evans-jep-sample-proposal-v2.txt");
  expect(await readFile(await file.path(), "utf8")).toContain("Demonstration only.");
  await page.getByRole("button", { name: "Confirm sample scope" }).click();
  await page.getByRole("button", { name: "Billing plan" }).click();
  await expect(page.getByText("Sample allocation total")).toBeVisible();
  await expect(page.getByRole("button", { name: /pay now|checkout/i })).toHaveCount(0);
  await page.getByRole("button", { name: "Founder dashboard" }).click();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.getByRole("button", { name: "Open sample project" }).click();
  await page.getByRole("button", { name: "Go to milestones" }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Begin sample milestone" }).click();
    await page.getByRole("button", { name: "Submit sample for review" }).click();
    await page.getByRole("button", { name: "Client workspace" }).click();
    await page.getByRole("button", { name: "Accept sample milestone" }).click();
    await page.getByRole("button", { name: "Founder dashboard" }).click();
  }
  await page.getByRole("button", { name: "Complete sample project" }).click();
  await page.getByRole("button", { name: "Activity", exact: true }).click();
  await expect(page.getByText("Sample project completed", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reset walkthrough" }).click();
  await expect(page.getByRole("button", { name: "Client workspace" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Your sample request is awaiting review.")).toBeVisible();
});

test("project workspace is responsive, synthetic, does not submit data, and resets on reload", async ({ page, request }) => {
  const mutations: string[] = [];
  page.on("request", (r) => { if (["POST", "PATCH", "PUT", "DELETE"].includes(r.method())) mutations.push(r.url()); });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/client-workspace");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/u);
  const response = await request.get("/client-workspace");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const local = await page.evaluate(() => JSON.stringify(localStorage));
  await page.getByLabel("Sample client").selectOption("demo-studio");
  await page.getByRole("button", { name: "Delivery", exact: true }).click();
  await page.getByRole("button", { name: "Request milestone revision" }).click();
  await page.getByRole("button", { name: "Messages", exact: true }).click();
  await expect(page.getByText("Please review the accessibility and clarity of the deliverable.")).toBeVisible();
  await page.getByRole("button", { name: "Add sample message" }).click();
  await expect(page.getByRole("list", { name: "Sample messages" }).getByText("I would like to clarify the sample requirements.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Founder dashboard" }).click();
  await page.getByLabel("Filter by stage").selectOption("complete");
  await expect(page.getByText("No sample projects in this stage.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "No sample project available" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toEqual(local);
  expect(mutations).toEqual([]);
  await page.reload();
  await expect(page.getByRole("button", { name: /School information website/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Inventory prototype/ })).toHaveCount(0);
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/client-workspace");
});

test("client and founder workspace surfaces have no automated axe findings in both appearances", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/client-workspace");
    for (const role of ["Client workspace", "Founder dashboard"]) {
      await page.getByRole("button", { name: role }).click();
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations, `${colorScheme} ${role}`).toEqual([]);
    }
  }
});

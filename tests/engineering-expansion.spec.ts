import { expect, test } from "@playwright/test";

test("expanded library discovers lessons and runs a synthetic release simulation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/engineering");
  await page.getByLabel("Search technical lessons").fill("Promote a verified release");
  await expect(page.getByRole("link", { name: "Promote a verified release" })).toBeVisible();
  await page.getByRole("link", { name: "Promote a verified release" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Promote a verified release");
  const lab = page.getByRole("region", { name: "Release decision laboratory" });
  await expect(lab.getByRole("status")).toHaveText("Hold promotion");
  await expect(lab.getByLabel("Promote synthetic artifact")).toBeDisabled();
  await lab.getByLabel("Candidate checks passed").check();
  await lab.getByLabel("Release explicitly authorized").check();
  await expect(lab.getByRole("status")).toHaveText("Eligible for authorized promotion");
  await lab.getByLabel("Promote synthetic artifact").check();
  await expect(lab.getByRole("status")).toHaveText("Await live verification");
  await lab.getByLabel("Live verification", { exact: true }).selectOption("failed");
  await expect(lab.getByRole("status")).toHaveText("Recover and verify");
  await lab.getByLabel("Live verification", { exact: true }).selectOption("passed");
  await expect(lab.getByRole("status")).toHaveText("Live verification passed");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("retrieval and budget laboratories handle boundary values", async ({ page }) => {
  await page.goto("/engineering/retrieval");
  const retrieval = page.getByRole("region", { name: "Retrieval quality laboratory" });
  await expect(retrieval.getByRole("status")).toContainText("Precision: 60.0%");
  await expect(retrieval.getByRole("status")).toContainText("Recall: 75.0%");
  await retrieval.getByLabel(/Relevant retrieved/).fill("0");
  await retrieval.getByLabel(/Irrelevant retrieved/).fill("0");
  await expect(retrieval.getByRole("status")).toContainText("Undefined (none retrieved)");
  await page.goto("/engineering/observability");
  const budget = page.getByRole("region", { name: "Error budget laboratory" });
  await expect(budget.getByRole("status")).toContainText("Remaining budget: -2.");
  await budget.getByLabel(/Eligible requests/).fill("0");
  await expect(budget.getByRole("status")).toContainText("Insufficient evidence");
});

test("journeys share earlier progress and retain marks across reload", async ({ page }) => {
  await page.goto("/journeys");
  const milestones = page.getByRole("region", { name: "Learning milestones" });
  const first = milestones.locator("ol > li").first();
  await expect(first.getByRole("heading")).toHaveText("Contracts before implementation");
  await first.getByRole("checkbox").check();
  await page.getByLabel("Learning journey", { exact: true }).selectOption("intelligence");
  const shared = milestones.locator("li").filter({ has: page.getByRole("heading", { name: "Contracts before implementation", exact: true }) });
  await expect(shared.getByRole("checkbox")).toBeChecked();
  await page.reload();
  await expect(first.getByRole("checkbox")).toBeChecked();
  await first.getByRole("checkbox").uncheck();
  await expect(first.getByRole("checkbox")).not.toBeChecked();
});

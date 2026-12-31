import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("catalogue links both genuine products and the business roadmap", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products");
  await expect(page.getByRole("link", { name: "Open Website Launch Kit", exact: true })).toHaveAttribute("href", "/templates");
  await page.getByRole("link", { name: "Open Business Launch Kit", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give your business idea a practical foundation." })).toBeVisible();
  expect((await request.get("/products/unknown")).status()).toBe(404);
  await page.goto("/start/business");
  await expect(page.getByRole("link", { name: "Open the Business Launch Kit", exact: true })).toHaveAttribute("href", "/products/business-launch-kit");
});

test("business plan can be calculated, exported, restored and updated at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/business-launch-kit");
  await page.getByRole("button", { name: "Download business kit (.zip)", exact: true }).click();
  const fileErrors = page.getByRole("region", { name: "Keep the work you have done." }).getByRole("alert");
  await expect(fileErrors).toContainText("Complete the highlighted");
  for (const [label, value] of [
    ["Business or project name (required)", "North Studio"],
    ["Target customer (required)", "Local retailers"],
    ["Customer problem (required)", "Maintaining product details"],
    ["Proposed offer (required)", "A useful catalogue"],
    ["Customer acquisition and delivery (required)", "Direct enquiry and delivery"],
    ["First validation experiment (required)", "Discuss a prototype"],
    ["Success measure and decision rule (required)", "Review results before expansion"],
    ["Selling price per unit (NGN)", "10000"],
    ["Variable cost per unit (NGN)", "4000"],
    ["Monthly fixed costs (NGN)", "60000"],
    ["One-time startup costs (NGN)", "50000"],
    ["Starting cash available (NGN)", "100000"],
    ["Low monthly sales (units)", "5"],
    ["Base monthly sales (units)", "10"],
    ["High monthly sales (units)", "15"],
  ]) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  const results = page.getByRole("region", { name: "Live scenario comparison" });
  await expect(results).toContainText("10 units");
  await expect(results).toContainText("NGN 6,000.00");
  const low = results.locator("article").filter({ has: page.getByRole("heading", { name: "Low scenario · 5 units/month" }) });
  await expect(low).toContainText("310,000.00");
  await expect(low).toContainText("Month 2");
  await page.getByLabel("View monthly cash flow", { exact: true }).selectOption("low");
  await expect(page.getByRole("table", { name: "Low scenario cash flow (NGN)" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Low scenario cash flow (NGN)" }).getByRole("row")).toHaveCount(14);
  await page.getByRole("checkbox", { name: /Speak to potential customers/ }).check();
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download business kit (.zip)", exact: true }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("north-studio-business-kit.zip");
  const zip = await readFile(await download.path());
  const files = new Map<string, string>();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const nameLength = zip.readUInt16LE(offset + 26);
    const extraLength = zip.readUInt16LE(offset + 28);
    const name = zip.toString("utf8", offset + 30, offset + 30 + nameLength);
    const start = offset + 30 + nameLength + extraLength;
    files.set(name, zip.toString("utf8", start, start + size));
    offset = start + size;
  }
  expect(files.size).toBe(7);
  expect(files.get("business-plan.txt")).toContain("North Studio");
  expect(files.get("cash-flow.csv")?.trim().split("\r\n")).toHaveLength(40);
  const project = files.get("project.json") || "";
  expect(JSON.parse(project)).toMatchObject({ completed: ["customer"], numbers: { lowUnits: "5", baseUnits: "10", highUnits: "15" } });
  await page.getByLabel("Business or project name (required)", { exact: true }).fill("Changed");
  await page.getByLabel("Reopen a saved business project", { exact: true }).setInputFiles({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(project) });
  await expect(page.getByLabel("Business or project name (required)", { exact: true })).toHaveValue("North Studio");
  await expect(page.getByRole("checkbox", { name: /Speak to potential customers/ })).toBeChecked();
  await page.getByLabel("Reopen a saved business project", { exact: true }).setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(fileErrors).toContainText("not a valid Business Launch Kit");
  await expect(page.getByLabel("Business or project name (required)", { exact: true })).toHaveValue("North Studio");
  await page.getByLabel("Low monthly sales (units)", { exact: true }).fill("20");
  await page.getByRole("button", { name: "Check assumptions", exact: true }).click();
  await expect(page.getByText("Monthly sales must be ordered low ≤ base ≤ high.", { exact: true })).toBeVisible();
  await expect(results).toContainText("Complete every financial assumption");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("unfinished draft can be saved without making up business figures", async ({ page }) => {
  await page.goto("/products/business-launch-kit");
  await page.getByLabel("Business or project name (required)", { exact: true }).fill("Early idea");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save working project (.json)", exact: true }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("early-idea-project.json");
  expect(JSON.parse(await readFile(await download.path(), "utf8"))).toMatchObject({ plan: { name: "Early idea" }, numbers: { price: "", baseUnits: "" } });
});

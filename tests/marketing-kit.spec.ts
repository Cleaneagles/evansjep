import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";

test("marketing kit is discoverable from catalogue and business services", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Open Digital Marketing & Content Launch Kit", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Make your campaign purposeful and measurable." })).toBeVisible();
  await page.goto("/services/business");
  await expect(page.getByRole("link", { name: "Plan a measurable marketing campaign" })).toHaveAttribute("href", "/products/marketing-launch-kit");
});

test("marketing planner creates real calendar, captions, links, metrics and archive at phone width", async ({ page, context }, testInfo) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/marketing-launch-kit");
  const region = page.getByRole("region", { name: "Take your campaign files with you." });
  const prepare = page.getByRole("button", { name: "Prepare marketing kit (ZIP)", exact: true });
  await prepare.click();
  await expect(region.getByRole("alert")).toContainText("Complete the campaign");
  for (const [label, value] of [
    ["Campaign name", "New Workshop"], ["Target audience", "Independent creators"], ["Offer or message", "A practical resource"],
    ["Campaign goal", "Measure interest"], ["Success measure and decision rule", "Review measured clicks"],
    ["Public HTTPS destination", "https://example.com/products?keep=1#details"], ["Campaign start date", "2027-01-05"],
  ]) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Use campaign name as slug", exact: true }).click();
  await expect(page.getByLabel("Campaign tracking slug", { exact: true })).toHaveValue("new-workshop");
  await page.getByLabel("Number of posts", { exact: true }).selectOption("3");
  await page.getByLabel("Days between posts", { exact: true }).selectOption("2");
  await page.getByRole("checkbox", { name: "X", exact: true }).check();
  await page.getByRole("button", { name: "Generate schedule", exact: true }).click();
  await expect(page.getByLabel("Post 1 date", { exact: true })).toHaveValue("2027-01-05");
  await expect(page.getByLabel("Post 2 date", { exact: true })).toHaveValue("2027-01-07");
  await expect(page.getByLabel("Post 2 channel", { exact: true })).toHaveValue("x");
  await expect(page.getByLabel("Post 3 date", { exact: true })).toHaveValue("2027-01-09");
  for (const [label, value] of [["Post 1 Headline or hook", "A useful resource"], ["Post 1 Main content", "Build your next project."], ["Post 1 Call to action", "Explore the resource"]]) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByLabel("Post 1 status (manual)", { exact: true }).selectOption("ready");
  await expect(page.getByLabel("Post 1 assembled copy", { exact: true })).toHaveValue(/A useful resource\n\nBuild your next project/);
  const tracking = await page.getByLabel("Post 2 tracking link", { exact: true }).inputValue();
  const url = new URL(tracking);
  expect(url.searchParams.get("utm_source")).toBe("x");
  expect(url.searchParams.get("utm_content")).toBe("post-2");
  expect(url.searchParams.get("keep")).toBe("1");
  expect(url.hash).toBe("#details");
  for (const [label, value] of [
    ["Website Planned budget (NGN)", "10000"], ["Website Actual spend (NGN)", "5000"],
    ["Website Impressions", "1000"], ["Website Tracked clicks", "100"],
    ["Website Click-attributed conversions", "10"], ["Website Attributed revenue (NGN)", "15000"],
  ]) await page.getByLabel(label, { exact: true }).fill(value);
  const results = page.getByRole("region", { name: "Declared-channel performance" });
  await expect(results).toContainText("10.00%");
  await expect(results).toContainText("3.00×");
  await page.getByLabel("Additional reporting channel", { exact: true }).selectOption("x");
  await page.getByRole("button", { name: "Add reporting channel", exact: true }).click();
  await expect(results).toContainText("1/2 reporting");
  await expect(results).toContainText("Incomplete");
  await page.getByRole("button", { name: "Remove X reporting", exact: true }).click();
  await expect(results).toContainText("3.00×");
  await prepare.scrollIntoViewIfNeeded();
  await prepare.click();
  const link = page.getByRole("link", { name: "Download marketing kit (ZIP)", exact: true });
  await expect(link).toHaveAttribute("download", "new-workshop-marketing-kit.zip");
  const event = page.waitForEvent("download", { timeout: 15_000 });
  await link.click();
  const zip = await readFile(await (await event).path());
  const files = new Map<string, string>();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const length = zip.readUInt16LE(offset + 26);
    const name = zip.toString("utf8", offset + 30, offset + 30 + length);
    const start = offset + 30 + length + zip.readUInt16LE(offset + 28);
    files.set(name, zip.toString("utf8", start, start + size)); offset = start + size;
  }
  expect(files.size).toBe(10);
  expect(files.get("content-calendar.ics")).toContain("DTSTART:20270105T090000");
  expect(files.get("content-calendar.ics")?.match(/BEGIN:VEVENT/g)).toHaveLength(3);
  expect(files.get("captions.txt")).toContain("A useful resource");
  expect(files.get("tracking-links.csv")).toContain("utm_content=post-2");
  expect(files.get("budget-performance.csv")).toContain("5000.00");
  const project = files.get("project.json") || "";
  await page.getByLabel("Campaign name", { exact: true }).fill("Changed");
  await expect(link).toHaveCount(0);
  await page.getByLabel("Reopen marketing project JSON", { exact: true }).setInputFiles({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(project) });
  await expect(page.getByLabel("Campaign name", { exact: true })).toHaveValue("New Workshop");
  await expect(page.getByLabel("Post 2 date", { exact: true })).toHaveValue("2027-01-07");
  await page.getByLabel("Reopen marketing project JSON", { exact: true }).setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(region.getByRole("alert")).toContainText("could not be reopened");
  await expect(page.getByLabel("Campaign name", { exact: true })).toHaveValue("New Workshop");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const path = testInfo.outputPath("campaign-dashboard.html");
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, files.get("campaign-dashboard.html") || "");
  const offline = await context.newPage();
  await offline.setViewportSize({ width: 320, height: 700 });
  await offline.goto(pathToFileURL(path).href);
  await expect(offline.getByRole("heading", { name: "New Workshop", level: 1 })).toBeVisible();
  await expect(offline.getByText("A useful resource", { exact: true })).toBeVisible();
  expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await offline.close();
});

test("unfinished campaign can be saved without invented results", async ({ page }) => {
  await page.goto("/products/marketing-launch-kit");
  await page.getByLabel("Campaign name", { exact: true }).fill("Early campaign");
  const event = page.waitForEvent("download", { timeout: 15_000 });
  await page.getByRole("button", { name: "Save project JSON", exact: true }).click();
  const download = await event;
  expect(download.suggestedFilename()).toBe("early-campaign-marketing-project.json");
  expect(JSON.parse(await readFile(await download.path(), "utf8"))).toMatchObject({ campaign: { name: "Early campaign", audience: "" }, metrics: [{ spend: "", revenue: "", clicks: "" }] });
});

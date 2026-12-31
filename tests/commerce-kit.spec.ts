import { mkdir, readFile, writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { dirname } from "node:path";

test("commerce kit is discoverable from catalogue and commerce services", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Open Digital Commerce Launch Kit", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Build a store you can actually use." })).toBeVisible();
  await page.goto("/services/commerce");
  await expect(page.getByRole("link", { name: "Build your own working storefront with the Digital Commerce Launch Kit" })).toHaveAttribute("href", "/products/commerce-launch-kit");
});

test("seller builds a real storefront, tests the basket, exports and reopens their files", async ({ page, context }, testInfo) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/commerce-launch-kit");
  await page.getByRole("button", { name: "Prepare commerce kit (ZIP)", exact: true }).click();
  const errors = page.getByRole("region", { name: "Your launch files" }).getByRole("alert");
  await expect(errors).toContainText("Complete the catalogue");
  for (const [label, value] of [
    ["Store name", "North Supply"], ["Store headline", "Useful essentials"],
    ["Store introduction", "Browse our products"], ["Delivery and collection information", "Confirm delivery"],
    ["Public contact email (optional)", "contact@example.com"], ["Estimated delivery per basket", "200"],
    ["Product 1 SKU", "CABLE-1"], ["Product 1 Product name", "USB cable"], ["Product 1 Product description", "USB-C cable"],
    ["Product 1 Selling price", "1000"], ["Product 1 Private unit cost", "632.51"], ["Product 1 Stock quantity", "2"],
  ]) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole("button", { name: "Add product (1/8)", exact: true }).click();
  for (const [label, value] of [
    ["Product 2 SKU", "CASE-2"], ["Product 2 Product name", "Case"], ["Product 2 Product description", "Protective case"],
    ["Product 2 Selling price", "500"], ["Product 2 Private unit cost", "300"], ["Product 2 Stock quantity", "0"],
  ]) await page.getByLabel(label, { exact: true }).fill(value);
  const preview = page.frameLocator('iframe[title="Live commerce storefront"]');
  const add = preview.getByRole("button", { name: "Add one USB cable (CABLE-1)", exact: true });
  await add.click(); await add.click();
  await expect(add).toBeDisabled();
  await expect(preview.getByRole("button", { name: "Add one Case (CASE-2)", exact: true })).toBeDisabled();
  await expect(preview.locator("#total")).toHaveText(/2,200\.00/);
  await expect(preview.getByLabel("Order request draft")).toHaveValue(/ORDER REQUEST — NOT CONFIRMED/);
  await expect(preview.getByRole("button", { name: "Download order request" })).toBeDisabled();
  await preview.getByRole("button", { name: "Clear basket" }).click();
  await expect(preview.locator("#total")).toHaveText(/0\.00/);
  const prepare = page.getByRole("button", { name: "Prepare commerce kit (ZIP)", exact: true });
  await prepare.scrollIntoViewIfNeeded();
  await prepare.click();
  const downloadLink = page.getByRole("link", { name: "Download commerce kit (ZIP)", exact: true });
  await expect(downloadLink).toHaveAttribute("download", "north-supply-commerce-kit.zip");
  await expect(page.getByRole("region", { name: "Your launch files" }).getByRole("status")).toContainText("Commerce kit ready");
  const downloadEvent = page.waitForEvent("download", { timeout: 15_000 });
  await downloadLink.click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("north-supply-commerce-kit.zip");
  const zip = await readFile(await download.path());
  const files = new Map<string, string>();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const length = zip.readUInt16LE(offset + 26);
    const name = zip.toString("utf8", offset + 30, offset + 30 + length);
    const start = offset + 30 + length + zip.readUInt16LE(offset + 28);
    files.set(name, zip.toString("utf8", start, start + size));
    offset = start + size;
  }
  expect(files.size).toBe(6);
  const html = files.get("index.html") || "";
  expect(html).not.toContain("632.51");
  expect(files.get("inventory.csv")).toContain("632.51");
  const project = files.get("project.json") || "";
  await page.getByLabel("Store name", { exact: true }).fill("Changed");
  await expect(downloadLink).toHaveCount(0);
  await page.getByLabel("Reopen commerce project JSON", { exact: true }).setInputFiles({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(project) });
  await expect(page.getByLabel("Store name", { exact: true })).toHaveValue("North Supply");
  await page.getByLabel("Reopen commerce project JSON", { exact: true }).setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(errors).toContainText("could not be reopened");
  await expect(page.getByLabel("Store name", { exact: true })).toHaveValue("North Supply");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const localPath = testInfo.outputPath("storefront.html");
  await mkdir(dirname(localPath), { recursive: true });
  await writeFile(localPath, html);
  const offline = await context.newPage();
  await offline.setViewportSize({ width: 320, height: 700 });
  await offline.goto(pathToFileURL(localPath).href);
  await offline.getByRole("button", { name: "Add one USB cable (CABLE-1)" }).click();
  await expect(offline.locator("#total")).toHaveText(/1,200\.00/);
  const requestEvent = offline.waitForEvent("download", { timeout: 15_000 });
  await offline.getByRole("button", { name: "Download order request" }).click();
  const order = await requestEvent;
  expect(order.suggestedFilename()).toBe("order-request.txt");
  expect(await readFile(await order.path(), "utf8")).toContain("ORDER REQUEST — NOT CONFIRMED");
  expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await offline.close();
});

test("unfinished commerce project can be saved without invented product data", async ({ page }) => {
  await page.goto("/products/commerce-launch-kit");
  await page.getByLabel("Store name", { exact: true }).fill("Early catalogue");
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save project JSON", exact: true }).click();
  const file = await event;
  expect(file.suggestedFilename()).toBe("early-catalogue-commerce-project.json");
  expect(JSON.parse(await readFile(await file.path(), "utf8"))).toMatchObject({ store: { name: "Early catalogue" }, products: [{ sku: "", price: "", cost: "", stock: "" }] });
});

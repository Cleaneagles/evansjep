import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";

test("catalogue and website services link to the brand kit", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Open Brand Identity Launch Kit", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Give your idea a coherent identity." })).toBeVisible();
  await page.goto("/services/websites");
  await expect(page.getByRole("link", { name: "Prepare your visual identity and brand guidelines" })).toHaveAttribute("href", "/products/brand-identity-kit");
});

test("brand editor creates genuine SVG, PNG and guideline downloads at phone width", async ({ page, context }, testInfo) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/brand-identity-kit");
  const prepare = page.getByRole("button", { name: "Prepare brand kit (ZIP)", exact: true });
  const filesRegion = page.getByRole("region", { name: "Take your brand assets with you." });
  const errors = filesRegion.getByRole("alert");
  await prepare.click();
  await expect(errors).toContainText("Complete the positioning");
  for (const [label, value] of [
    ["Brand name", "Harbor Foundry"], ["Brand initials", "HF"], ["Tagline (optional)", "Useful tools"],
    ["Who you serve", "Independent retailers"], ["What you promise", "Clear tools"],
    ["Values and principles", "Care"], ["Voice and writing style", "Concise"],
    ["Position in the market", "PRIVATE STRATEGY test"],
  ]) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByLabel("Mark direction", { exact: true }).selectOption("aperture");
  await page.getByLabel("Typography direction", { exact: true }).selectOption("editorial");
  const primary = page.getByAltText("Harbor Foundry — Primary logo", { exact: true });
  await expect(primary).toBeVisible();
  await expect.poll(() => primary.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(1200);
  await page.getByLabel("Primary brand colour", { exact: true }).fill("#FFFFFF");
  await prepare.click();
  await expect(page.getByText("Primary text on background: choose colours with at least 4.5:1 contrast.", { exact: true })).toBeVisible();
  const zipLink = page.getByRole("link", { name: "Download brand kit (ZIP)", exact: true });
  await expect(zipLink).toHaveCount(0);
  await page.getByRole("button", { name: "Use Studio palette", exact: true }).click();
  await page.getByLabel("Primary brand colour", { exact: true }).fill("#214A42");
  await prepare.scrollIntoViewIfNeeded();
  await prepare.click();
  await expect(zipLink).toHaveAttribute("download", "harbor-foundry-brand-kit.zip");
  const zipEvent = page.waitForEvent("download", { timeout: 15_000 });
  await zipLink.click();
  const download = await zipEvent;
  expect(download.suggestedFilename()).toBe("harbor-foundry-brand-kit.zip");
  const zip = await readFile(await download.path());
  const files = new Map<string, string>();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const length = zip.readUInt16LE(offset + 26);
    const name = zip.toString("utf8", offset + 30, offset + 30 + length);
    const start = offset + 30 + length + zip.readUInt16LE(offset + 28);
    files.set(name, zip.toString("utf8", start, start + size)); offset = start + size;
  }
  expect(files.size).toBe(13);
  expect(files.get("logo-primary.svg")).toContain("Harbor Foundry");
  expect(files.get("logo-primary.svg")).not.toContain("PRIVATE STRATEGY");
  expect(files.get("brand-tokens.css")).toContain("--brand-primary: #214A42");
  expect(files.get("brand-guidelines.html")).toContain("PRIVATE STRATEGY");
  for (const [label, width, height] of [["Download primary logo (PNG)", 2400, 600], ["Download avatar (PNG)", 1024, 1024]] as const) {
    const link = page.getByRole("link", { name: label, exact: true });
    await expect(link).toBeVisible();
    const event = page.waitForEvent("download", { timeout: 15_000 });
    await link.click();
    const png = await readFile(await (await event).path());
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(png.readUInt32BE(16)).toBe(width);
    expect(png.readUInt32BE(20)).toBe(height);
  }
  const project = files.get("project.json") || "";
  await page.getByLabel("Brand name", { exact: true }).fill("Changed");
  await expect(zipLink).toHaveCount(0);
  await page.getByLabel("Reopen brand project JSON", { exact: true }).setInputFiles({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(project) });
  await expect(page.getByLabel("Brand name", { exact: true })).toHaveValue("Harbor Foundry");
  await expect(page.getByLabel("Primary brand colour", { exact: true })).toHaveValue("#214A42");
  await page.getByLabel("Reopen brand project JSON", { exact: true }).setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(errors).toContainText("could not be reopened");
  await expect(page.getByLabel("Brand name", { exact: true })).toHaveValue("Harbor Foundry");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const path = testInfo.outputPath("brand-guidelines.html");
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, files.get("brand-guidelines.html") || "");
  const offline = await context.newPage();
  await offline.setViewportSize({ width: 320, height: 700 });
  await offline.goto(pathToFileURL(path).href);
  await expect(offline.getByRole("heading", { name: "Harbor Foundry", level: 1 })).toBeVisible();
  await expect.poll(() => offline.getByAltText("Primary brand logo").evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(1200);
  expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await offline.close();
});

test("unfinished brand project can be saved without making up positioning", async ({ page }) => {
  await page.goto("/products/brand-identity-kit");
  await page.getByLabel("Brand name", { exact: true }).fill("Early idea");
  const event = page.waitForEvent("download", { timeout: 15_000 });
  await page.getByRole("button", { name: "Save project JSON", exact: true }).click();
  const file = await event;
  expect(file.suggestedFilename()).toBe("early-idea-brand-project.json");
  expect(JSON.parse(await readFile(await file.path(), "utf8"))).toMatchObject({ identity: { name: "Early idea", initials: "", tagline: "" }, brief: { audience: "", promise: "" } });
});

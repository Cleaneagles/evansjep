import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("website catalogue and the three original template details are available on mobile", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/templates");
  await expect(page.getByRole("heading", { name: "Build a website that belongs to you." })).toBeVisible();
  for (const [id, title] of [["service-business", "Service Business"], ["creative-portfolio", "Creative Portfolio"], ["organization", "Organization"]]) {
    await expect(page.getByRole("link", { name: `Customize ${title}`, exact: true })).toHaveAttribute("href", `/templates/${id}`);
    await page.goto(`/templates/${id}`);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator('iframe[title="Live website preview"]')).toHaveAttribute("sandbox", "");
    await expect(page.getByRole("button", { name: "Download website package (.zip)", exact: true })).toBeEnabled();
    await page.goto("/templates");
  }
  expect((await request.get("/templates/unknown")).status()).toBe(404);
  await page.goto("/start/website");
  await expect(page.getByRole("link", { name: "Explore the Website Launch Kit", exact: true })).toHaveAttribute("href", "/templates");
});

test("edited content previews, exports, restores and opens as an independent website", async ({ page, context }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/templates/service-business");
  await page.getByLabel("Website name", { exact: true }).fill("North Studio");
  const headline = page.getByRole("textbox", { name: "Headline", exact: true });
  await expect(headline).toBeVisible();
  await headline.fill("A clearer direction.");
  await expect(headline).toHaveValue("A clearer direction.");
  await expect(headline).toHaveAccessibleName("Headline");
  await page.getByRole("combobox", { name: "Colour palette", exact: true }).selectOption("blue");
  await page.getByLabel("Service 1 title", { exact: true }).fill("Design direction");
  await page.getByLabel("Public email (optional)", { exact: true }).fill("hello@example.test");
  const preview = page.frameLocator('iframe[title="Live website preview"]');
  await expect(preview.getByRole("heading", { level: 1, name: "A clearer direction." })).toBeVisible();
  await expect(preview.getByRole("heading", { name: "Design direction" })).toBeVisible();
  await expect(preview.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Phone", exact: true }).click();
  await expect(page.getByRole("button", { name: "Phone", exact: true })).toHaveAttribute("aria-pressed", "true");
  const downloadButton = page.getByRole("button", { name: "Download website package (.zip)", exact: true });
  await page.getByLabel("Website name", { exact: true }).fill("");
  await expect(downloadButton).toBeDisabled();
  await page.getByLabel("Website name", { exact: true }).fill("North Studio");
  const downloadEvent = page.waitForEvent("download");
  await downloadButton.click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("north-studio-website.zip");
  const zip = await readFile(await download.path());
  const extracted = new Map<string, string>();
  let offset = 0;
  while (zip.readUInt32LE(offset) === 0x04034b50) {
    const size = zip.readUInt32LE(offset + 18);
    const nameLength = zip.readUInt16LE(offset + 26);
    const extraLength = zip.readUInt16LE(offset + 28);
    const name = zip.toString("utf8", offset + 30, offset + 30 + nameLength);
    const start = offset + 30 + nameLength + extraLength;
    extracted.set(name, zip.toString("utf8", start, start + size));
    offset = start + size;
  }
  expect([...extracted.keys()]).toEqual(["index.html", "project.json", "website-brief.txt", "README.md"]);
  const project = extracted.get("project.json") || "";
  expect(JSON.parse(project)).toMatchObject({ name: "North Studio", headline: "A clearer direction.", theme: "blue", email: "hello@example.test" });
  await page.getByLabel("Website name", { exact: true }).fill("Changed draft");
  await page.getByLabel("Reopen saved project", { exact: true }).setInputFiles({ name: "project.json", mimeType: "application/json", buffer: Buffer.from(project) });
  await expect(page.getByLabel("Website name", { exact: true })).toHaveValue("North Studio");
  await page.getByLabel("Reopen saved project", { exact: true }).setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByRole("alert").filter({ hasText: "This project is invalid" })).toBeVisible();
  await expect(page.getByLabel("Website name", { exact: true })).toHaveValue("North Studio");

  const offline = await context.newPage();
  await offline.setContent(extracted.get("index.html") || "");
  await offline.setViewportSize({ width: 320, height: 720 });
  await expect(offline.getByRole("heading", { level: 1, name: "A clearer direction." })).toBeVisible();
  await expect(offline.getByRole("link", { name: "hello@example.test", exact: true })).toHaveAttribute("href", "mailto:hello@example.test");
  await expect(offline.locator("script, form")).toHaveCount(0);
  expect(await offline.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await offline.getByRole("link", { name: "Get in touch", exact: true }).click();
  await expect(offline).toHaveURL(/#contact$/);
  await offline.close();
});

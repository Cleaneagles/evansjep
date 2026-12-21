import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

test.skip(process.env.PUBLICATION_FIXTURE_TEST !== "1", "Disposable synthetic fixture build only");
test("approved-only editorial distribution, detail, search, notation and indexing boundaries", async ({
  page,
  request,
}) => {
  const sections = [
    ["/thinking", "approved-essay"],
    ["/engineering", "approved-article"],
    ["/books", "approved-book"],
    ["/divine-architecture", "approved-study"],
    ["/my-word", "approved-annual"],
  ];
  for (const [route, slug] of sections) {
    await page.goto(route);
    await expect(page.getByRole("link", { name: "Synthetic " + slug + " reading" })).toBeVisible();
    expect(await page.content()).not.toContain("private-draft");
    expect(await page.content()).not.toContain("future-scheduled");
    expect(await page.content()).not.toContain("withdrawn-record");
  }
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/editorial-library?section=engineering");
  await expect(page.getByRole("link", { name: "Synthetic approved-article reading" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Synthetic approved-book reading" })).toHaveCount(0);
  await page.getByLabel("Search approved records").fill("nonmatching phrase");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByText("No matching published editorial records.")).toBeVisible();
  const response = await request.get("/editorial-library/approved-article");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  await page.goto("/editorial-library/approved-article");
  await expect(page.getByRole("heading", { name: "Synthetic approved-article reading" })).toBeVisible();
  await expect(page.locator("math msup")).toHaveCount(1);
  await expect(page.locator(".editorial-flow li")).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Rejected link" })).toHaveCount(0);
  await expect(page.getByRole("img", { name: "Rejected image" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Synthetic approved-book reading" })).toBeVisible();
  expect(await page.content()).not.toContain("synthetic review (not public)");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  for (const slug of ["private-draft", "future-scheduled", "withdrawn-record"]) {
    const denied = await request.get("/editorial-library/" + slug);
    expect(denied.status()).toBe(404);
    expect(await denied.text()).not.toContain("Synthetic " + slug + " reading");
  }
  for (const path of ["/sitemap.xml", "/feed.xml"]) {
    const body = await (await request.get(path)).text();
    expect(body).not.toContain("editorial-library");
    expect(body).not.toContain("private-draft");
  }
});
test("data export requires explicit consent, drops owner override and isolates two synthetic members", async ({
  browser,
  request,
}) => {
  const a = await browser.newContext({
    baseURL: "http://127.0.0.1:4173",
    extraHTTPHeaders: { "x-ej-fixture-actor": "member-a" },
    viewport: { width: 320, height: 850 },
  });
  const b = await browser.newContext({
    baseURL: "http://127.0.0.1:4173",
    extraHTTPHeaders: { "x-ej-fixture-actor": "member-b" },
  });
  const url = "/api/member/data-export";
  try {
    expect((await request.post(url, { data: { action: "export", consent: true } })).status()).toBe(403);
    expect(
      (
        await a.request.post(url, { data: { action: "export", consent: true, owner: "member-b" } })
      ).status(),
    ).toBe(400);
    expect((await a.request.post(url, { data: { action: "export", consent: false } })).status()).toBe(
      400,
    );
    const page = await a.newPage();
    await page.goto("/fixture-review");
    const button = page.getByRole("button", { name: "Prepare private account export" });
    await expect(button).toBeDisabled();
    await page.getByRole("checkbox", { name: /I understand this download/ }).check();
    const pending = page.waitForEvent("download");
    await button.click();
    const dl = await pending;
    expect(dl.suggestedFilename()).toBe("evans-jep-account-data.json");
    const json = JSON.parse(await readFile((await dl.path()) ?? "", "utf-8"));
    expect(json.account.id).toBe("member-a");
    expect(json.correspondence[0].body).toBe("Private reply member-a");
    expect(JSON.stringify(json)).not.toContain("member-b");
    const response = await b.request.post(url, { data: { action: "export", consent: true } });
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(JSON.stringify(await response.json())).not.toContain("member-a");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
  } finally {
    await a.close();
    await b.close();
  }
});

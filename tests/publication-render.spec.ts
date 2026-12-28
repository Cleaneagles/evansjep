import { expect, test } from "@playwright/test";

test.skip(process.env.PUBLICATION_FIXTURE_TEST !== "1", "Run against the isolated fixture build.");

test("approved fixture publishes while the draft is absent from routes and discovery", async ({
  page,
  request,
}) => {
  await page.goto("/thinking");
  await expect(page.getByRole("link", { name: "Synthetic archive & essay" })).toBeVisible();
  await page.getByRole("searchbox").fill("missing");
  await expect(page.getByRole("status")).toHaveText("0 publications");
  await page.getByRole("searchbox").fill("");
  await page.getByLabel("Topic").selectOption("Systems");
  await page.getByRole("link", { name: "Synthetic archive & essay" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Synthetic archive & essay");
  await expect(
    page.getByRole("navigation", { name: "Table of contents" }).getByRole("link", { name: "Results" }),
  ).toHaveAttribute("href", "#publication-results");
  await expect(page.getByRole("table")).toBeVisible();
  const unsafe = await page.getByRole("link", { name: "Unsafe fixture link" }).getAttribute("href");
  expect(unsafe).not.toContain("javascript:");
  await expect(page.locator("main script:not([type='application/ld+json'])")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Synthetic research" })).toBeVisible();
  expect((await request.get("/research")).status()).toBe(200);
  expect((await request.get("/journal")).status()).toBe(404);
  expect((await request.get("/journal/fixture-draft")).status()).toBe(404);
  const rss = await (await request.get("/feed.xml")).text();
  expect(rss).toContain("Synthetic archive &amp; essay");
  expect(rss).not.toContain("fixture-draft");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/research/fixture-research");
  expect(sitemap).not.toContain("fixture-draft");
});

test("approved research can be bookmarked and reopened from the device library", async ({ page }) => {
  await page.goto("/research/fixture-research");
  await page.getByRole("button", { name: "Save to My Library" }).click();
  await expect(page.getByRole("button", { name: "Remove from My Library" })).toBeVisible();
  await page.goto("/my-library");
  await page.getByRole("link", { name: "Synthetic research" }).click();
  await expect(page).toHaveURL(/\/research\/fixture-research$/);
  await page.getByRole("button", { name: "Remove from My Library" }).click();
  await expect(page.getByRole("button", { name: "Save to My Library" })).toBeVisible();
});


test("unified public archive includes approved books and essays but no private or draft records", async ({ page }) => {
  await page.goto("/archive?sort=newest");
  const results = page.locator(".knowledge-directory-results");
  await expect(results.getByRole("link", { name: "Synthetic publication fixture" })).toBeVisible();
  await expect(results.getByRole("link", { name: "Synthetic archive & essay" })).toBeVisible();
  await expect(results.getByRole("link", { name: "Synthetic research" })).toBeVisible();
  await expect(results).not.toContainText("Synthetic draft marker");
  await expect(results).not.toContainText("Draft synthetic book");
  await page.goto("/discover?source=publications&q=synthetic");
  await expect(page.locator(".knowledge-directory-results").getByRole("link", { name: "Synthetic research" })).toBeVisible();
  await expect(page.locator(".knowledge-directory-results").getByRole("link", { name: "Synthetic publication fixture" })).toBeVisible();
  await expect(page.locator(".knowledge-directory-results")).not.toContainText("Synthetic draft marker");
});

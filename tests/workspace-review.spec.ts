import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.skip(process.env.PUBLICATION_FIXTURE_TEST !== "1", "Disposable synthetic fixture build only");
const base = "http://127.0.0.1:4173";
test("editorial creation, markdown preview, independent approval, projection and history", async ({
  browser,
}) => {
  const editor = await browser.newContext({
    baseURL: base,
    extraHTTPHeaders: { "x-ej-fixture-actor": "editor" },
    viewport: { width: 320, height: 850 },
  });
  const admin = await browser.newContext({
    baseURL: base,
    extraHTTPHeaders: { "x-ej-fixture-actor": "admin" },
    viewport: { width: 320, height: 850 },
  });
  try {
    const page = await editor.newPage();
    await page.goto("/fixture-review");
    await expect(page.getByRole("button", { name: "New draft" })).toBeEnabled();
    await page.getByLabel("Slug", { exact: true }).fill("synthetic-browser-review");
    await page.getByLabel("Title", { exact: true }).fill("Synthetic browser review");
    await page.getByLabel("Summary", { exact: true }).fill("Synthetic metadata only.");
    await page.getByLabel("Author", { exact: true }).fill("Fixture editorial team");
    await page.getByLabel("Markdown body").fill("**Synthetic Markdown**");
    await page.getByRole("button", { name: "Preview Markdown" }).click();
    await expect(page.locator(".workspace-preview strong")).toHaveText("Synthetic Markdown");
    await page.getByRole("button", { name: "Create draft" }).click();
    await expect(page.getByText("Revision 1 saved — draft.")).toBeVisible();
    expect(
      (await (await editor.request.get("/api/member/editorial?view=public")).json()).records,
    ).toEqual([]);
    const submit = page.getByRole("button", { name: "Submit saved revision for review" });
    await expect(submit).toBeEnabled();
    await page.getByLabel("Markdown body").fill("**Unsaved synthetic edit**");
    await expect(submit).toBeDisabled();
    await expect(page.getByText("Save your draft changes before submitting for review.")).toBeVisible();
    await page.getByRole("button", { name: "Save new draft revision" }).click();
    await expect(page.getByText("Revision 2 saved — draft.")).toBeVisible();
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(page.getByText("Revision 3 saved — review.")).toBeVisible();
    expect(
      (
        await editor.request.post("/api/member/editorial", {
          data: {
            action: "approve",
            slug: "synthetic-browser-review",
            revision: 3,
            reviewed: true,
            evidence: "fixture",
          },
        })
      ).status(),
    ).toBe(403);
    const review = await admin.newPage();
    await review.goto("/fixture-review");
    await review.getByRole("button", { name: "Synthetic browser review — review" }).click();
    await review.getByLabel("Approval evidence reference").fill("Synthetic review reference");
    await review.getByRole("checkbox", { name: /I independently reviewed/ }).check();
    await review.getByRole("button", { name: "Approve revision" }).click();
    await expect(review.getByText("Revision 4 saved — approved.")).toBeVisible();
    await review.getByRole("button", { name: "Publish approved revision" }).click();
    await expect(review.getByText("Revision 5 saved — published.")).toBeVisible();
    const visible = (await (await editor.request.get("/api/member/editorial?view=public")).json())
      .records;
    expect(visible).toHaveLength(1);
    expect(visible[0].title).toBe("Synthetic browser review");
    expect(visible[0].body).toBe("**Unsaved synthetic edit**");
    expect(visible[0].approvalRef).toBeUndefined();
    await review.getByRole("button", { name: "Load revision and decision history" }).click();
    await expect(review.getByText("Revision 1: create")).toBeVisible();
    expect(await review.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const axe = await new AxeBuilder({ page: review })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
    await review.getByRole("button", { name: "Archive and withdraw" }).click();
    await expect(review.getByText("Revision 6 saved — archived.")).toBeVisible();
    expect(
      (await (await editor.request.get("/api/member/editorial?view=public")).json()).records,
    ).toEqual([]);
  } finally {
    await editor.close();
    await admin.close();
  }
});
test("private collection consent, owner isolation, progress, export and erasure in synthetic browser", async ({
  browser,
}) => {
  const a = await browser.newContext({
    baseURL: base,
    extraHTTPHeaders: { "x-ej-fixture-actor": "member-a" },
    viewport: { width: 320, height: 850 },
  });
  const b = await browser.newContext({
    baseURL: base,
    extraHTTPHeaders: { "x-ej-fixture-actor": "member-b" },
  });
  try {
    const page = await a.newPage();
    await page.goto("/fixture-review");
    await expect(page.getByRole("button", { name: "Refresh account library" })).toBeEnabled();
    await page.evaluate(() =>
      localStorage.setItem(
        "ej.library.v1",
        JSON.stringify([
          {
            id: "engineering:software",
            title: "Contracts before implementation",
            href: "/engineering/software",
            kind: "engineering",
            progress: 40,
          },
        ]),
      ),
    );
    await expect(page.getByRole("button", { name: "Import consenting local bookmarks" })).toBeDisabled();
    await page.getByRole("checkbox", { name: /I consent/ }).check();
    await page.getByRole("button", { name: "Import consenting local bookmarks" }).click();
    await expect(page.getByRole("link", { name: "Contracts before implementation" })).toBeVisible();
    expect((await (await b.request.get("/api/member/collection")).json()).items).toEqual([]);
    await page.getByLabel("Set progress").selectOption("100");
    await expect(page.getByText("1 completed lessons")).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export account library" }).click();
    expect((await download).suggestedFilename()).toBe("evans-jep-account-library.json");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
    await page.getByLabel(/Type ERASE LIBRARY/).fill("ERASE LIBRARY");
    await page.getByRole("button", { name: "Erase account library" }).click();
    await expect(page.getByText("No matching account records.")).toBeVisible();
    expect((await (await a.request.get("/api/member/collection")).json()).items).toEqual([]);
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem("ej.library.v1") ?? "[]").length),
    ).toBe(1);
  } finally {
    await a.close();
    await b.close();
  }
});


test("cinematic media respects reduced motion and removes failed media controls", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-ej-fixture-actor": "cinematic" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  let requested = false;
  await page.route("**/synthetic-unavailable-motion.mp4", async (route) => {
    requested = true;
    await route.fulfill({ status: 404, contentType: "text/plain", body: "Synthetic unavailable media" });
  });
  await page.goto("/fixture-review");
  await expect(page.getByRole("heading", { name: "Synthetic motion failure fixture" })).toBeVisible();
  await expect(page.locator(".builder-cinematic video")).toHaveCount(0);
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  expect(requested).toBe(false);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => requested).toBe(true);
  await expect(page.locator(".builder-cinematic video")).toHaveCount(0);
  await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Synthetic motion failure fixture" })).toBeVisible();
});

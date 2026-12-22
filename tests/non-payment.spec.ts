import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
test("learning search, capacity exercise, local save/progress/export/clear", async ({ page }) => {
  await page.goto("/engineering");
  await page.getByLabel("Search technical lessons").fill("capacity");
  await expect(page.getByRole("link", { name: "Design for capacity and failure" })).toBeVisible();
  await page.getByRole("link", { name: "Design for capacity and failure" }).click();
  await expect(page.getByText("Estimated backlog: 20 jobs.")).toBeVisible();
  await page.getByRole("button", { name: "Save to My Library" }).click();
  await expect(page.getByRole("button", { name: "Remove from My Library" })).toBeVisible();
  await page.goto("/my-library");
  await expect(page.getByRole("link", { name: "Design for capacity and failure" })).toBeVisible();
  const slider = page.getByRole("slider");
  await slider.fill("80");
  await expect(page.getByText("Progress (80%)")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Progress (80%)")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export local library" }).click();
  expect((await download).suggestedFilename()).toBe("evans-jep-library.json");
  await page.getByRole("button", { name: "Clear local library" }).click();
  await page.getByRole("button", { name: "Confirm clear" }).click();
  await expect(page.getByText("No saved resources in this view.")).toBeVisible();
});
test("Divine Architecture search, subject route, private lab and approved declaration exports", async ({
  page,
  request,
}) => {
  await page.goto("/divine-architecture");
  await expect(page.getByText("85 reading records")).toBeVisible();
  await page.getByLabel("Collection type").selectOption("Subject");
  await expect(page.getByText("31 reading records")).toBeVisible();
  await page.getByLabel("Search by subject or Scripture").fill("Jesus Christ");
  await page.getByRole("link", { name: "Jesus Christ", exact: true }).click();
  await expect(
    page.getByText("Christological reading, not an ordinary human development case study."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Open study laboratory" }).click();
  await page.getByLabel("Personal reflection").fill("Synthetic local reflection.");
  const labDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export private study" }).click();
  expect((await labDownload).suggestedFilename()).toBe("scripture-study.txt");
  await page.reload();
  await expect(page.getByLabel("Personal reflection")).toHaveValue("");
  await page.goto("/my-word/2027");
  await expect(page.getByText("A trophy of His victory.", { exact: true })).toBeVisible();
  const image = await request.get("/my-word-2027.svg");
  expect(await image.text()).toContain("A trophy of His victory.");
  const cardDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download declaration card (PNG)" }).click();
  expect((await cardDownload).suggestedFilename()).toBe("my-word-2027.png");
});
test("unverified community, inquiry and administration fail closed", async ({ page, request }) => {
  await page.goto("/community");
  const participation = page.getByRole("region", { name: "Participation" });
  await expect(participation.getByText(/Community participation is not yet open/)).toBeVisible();
  await expect(participation.getByText(/Isolated member review is configured/)).toHaveCount(0);
  await page.getByRole("link", { name: "Engineering & Technology" }).click();
  await expect(page).toHaveURL(/\/community\/engineering$/u);
  await expect(page.getByText(/Participation is not yet open/)).toBeVisible();
  await page.getByRole("link", { name: "All discussion areas and guidelines" }).click();
  await expect(page).toHaveURL(/\/community$/u);
  await expect(page.getByRole("region", { name: "Community guidelines" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore professional collaboration" })).toHaveAttribute(
    "href",
    "/collaboration",
  );
  await page.goto("/collaboration");
  const boundaries = page.getByRole("region", { name: "Before making an inquiry" });
  await expect(boundaries.getByText(/Evans Jep and PECTRAN are distinct identities/)).toBeVisible();
  await expect(boundaries.getByText(/Member inquiry storage remains disabled/)).toBeVisible();
  await expect(boundaries.getByText(/Isolated member inquiry review is configured/)).toHaveCount(0);
  await page.getByRole("link", { name: "Research collaboration" }).click();
  await expect(page).toHaveURL(/\/collaboration\/research$/u);
  await expect(page.getByText(/Member inquiry storage remains disabled/)).toBeVisible();
  await page.getByRole("link", { name: "Continue to correspondence" }).click();
  await expect(page).toHaveURL(/\/contact\?topic=research$/u);
  await expect(page.getByRole("heading", { name: "Research collaboration" })).toBeVisible();
  await expect(page.getByText(/Do not submit confidential information or trade secrets/)).toBeVisible();
  await page.goto("/administration");
  await expect(page.getByText(/Administrative review is disabled/)).toBeVisible();
  expect((await request.get("/api/member/workspace?view=review")).status()).toBe(503);
  expect((await request.get("/api/member/library")).status()).toBe(503);
  expect(
    (
      await request.post("/api/member/complimentary", {
        data: { action: "issue", memberId: "synthetic", publicationId: "synthetic" },
      })
    ).status(),
  ).toBe(503);
  expect(
    (
      await request.post("/api/member/workspace", {
        data: { action: "moderate", id: "example", decision: "published" },
      })
    ).status(),
  ).toBe(503);
});
test("new reading and learning views reflow and pass automated accessibility checks", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of [
    "/engineering",
    "/engineering/cloud",
    "/my-library",
    "/divine-architecture",
    "/divine-architecture/subjects/jesus-christ",
    "/divine-architecture/laboratory",
    "/books",
  ]) {
    await page.setViewportSize({ width: 320, height: 850 });
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(
      320,
    );
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations, route).toEqual([]);
  }
});
test("new private APIs are fail-closed and technical assessment works", async ({ page, request }) => {
  expect((await request.get("/api/member/editorial")).status()).toBe(503);
  expect(
    (
      await request.post("/api/member/data-export", { data: { action: "export", consent: true } })
    ).status(),
  ).toBe(503);
  expect((await request.get("/editorial-library/unapproved-record")).status()).toBe(404);
  expect(
    (
      await request.post("/api/member/editorial", {
        data: { action: "publish", slug: "synthetic", revision: 1 },
      })
    ).status(),
  ).toBe(503);
  expect((await request.get("/api/member/collection?view=closures")).status()).toBe(503);
  expect(
    (
      await request.post("/api/member/collection", {
        data: { action: "erase", expected: null, confirm: "ERASE LIBRARY" },
      })
    ).status(),
  ).toBe(503);
  await page.goto("/editorial-library");
  await expect(
    page.getByText("The independently reviewed editorial reading service is not available."),
  ).toBeVisible();
  await page.goto("/engineering/software");
  await page.getByRole("radio", { name: "Reject the conflicting replay" }).check();
  await expect(page.getByText(/Correct. An idempotency identifier/)).toBeVisible();
});

test("a full device library refuses additional bookmarks without evicting existing resources", async ({
  page,
}) => {
  await page.goto("/engineering");
  await page.evaluate(() => {
    const items = Array.from({ length: 250 }, (_, i) => ({
      id: `engineering:fixture-${i}`,
      title: `Synthetic resource ${i}`,
      href: "/engineering",
      kind: "engineering",
      progress: 0,
    }));
    localStorage.setItem("ej.library.v1", JSON.stringify(items));
  });
  await page.reload();
  await page.getByLabel("Search technical lessons").fill("capacity");
  await page.getByRole("link", { name: "Design for capacity and failure" }).click();
  await page.getByRole("button", { name: "Save to My Library" }).click();
  await expect(page.getByText("Your local library is full. Remove a resource before saving another.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save to My Library" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  const ids = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ej.library.v1") ?? "[]").map(
      (item: { id: string }) => item.id,
    ),
  );
  expect(ids).toEqual(Array.from({ length: 250 }, (_, i) => `engineering:fixture-${i}`));
});

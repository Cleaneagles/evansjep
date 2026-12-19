import { test, expect } from "@playwright/test";
test("approved catalogue and sample render and free file resolves; drafts remain hidden", async ({
  page,
  request,
}) => {
  test.skip(process.env.PUBLICATION_FIXTURE_TEST !== "1", "Isolated fixture only");
  await page.goto("/books");
  await expect(page.getByRole("link", { name: "Synthetic publication fixture" })).toBeVisible();
  await expect(page.getByText("Draft synthetic book")).toHaveCount(0);
  await page.locator("main").getByRole("combobox").selectOption("epub");
  await expect(page.getByText("No publications match this search.")).toBeVisible();
  await page.locator("main").getByRole("combobox").selectOption("");
  await page.getByRole("link", { name: "Synthetic publication fixture" }).click();
  await expect(page.getByText("Synthetic sample")).toBeVisible();
  await expect(page.getByText("Draft edition fixture")).toHaveCount(0);
  const response = await request.get("/free-books/synthetic.pdf");
  expect(response.ok()).toBeTruthy();
  expect((await response.body()).subarray(0, 8).toString()).toBe("%PDF-1.4");
  expect((await request.get("/books/draft-book")).status()).toBe(404);
});

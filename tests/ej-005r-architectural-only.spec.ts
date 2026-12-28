import { expect, test } from "@playwright/test";

test("homepage cinematic contains no founder portrait frames", async ({ page }) => {
  await page.goto("/");
  const film = page.locator(".home-portrait .builder-cinematic");
  await expect(film).toHaveCount(1);
  await expect(film.locator(".cinematic-portrait-frame")).toHaveCount(0);
  await expect(film).not.toHaveClass(/cinematic-portrait-poster/);
  await expect(page.locator(".home-founder-story img")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "A life entrusted with purpose." })).toBeVisible();
});

test("biography retains approved editorial portraits", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".biography-introduction .biography-portrait img")).toHaveCount(1);
  await expect(page.locator(".biography-journey-portrait img")).toHaveCount(1);
  await expect(page.locator(".biography-conviction .biography-portrait img")).toHaveCount(1);
});

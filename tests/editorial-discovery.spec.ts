import { expect, test } from "@playwright/test";

test("wordmark and discovery retain a useful narrow-screen navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.locator(".masthead .brand-lockup-link")).toHaveText("Evans Jep");
    await expect(page.locator("footer .brand-lockup-link")).toHaveText("Evans Jep");
    await expect(page.locator(".brand-lockup-image")).toHaveCount(0);
    await expect(page.locator(".masthead").getByRole("link", { name: "Search the site" })).toBeVisible();
    await expect(page.locator(".masthead").getByRole("link", { name: "Work with me" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const selection = page.getByRole("region", { name: "Explore something real." });
    await expect(selection.locator(".ej-selection-card")).toHaveCount(3);
    for (const href of ["/engineering/storefront", "/engineering/agents", "/engineering/product"]) {
      await expect(selection.locator(`a[href="${href}"]`)).toHaveCount(1);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Toggle navigation").click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await menu.getByRole("button", { name: "Insights", exact: true }).click();
  await expect(menu.getByRole("link", { name: "Research inquiries", exact: true })).toHaveAttribute("href", "/research");
  await expect(menu.getByRole("button", { name: "All navigation", exact: true })).toBeVisible();
  await menu.getByRole("button", { name: "All navigation", exact: true }).click();
  await menu.getByRole("button", { name: "Focus", exact: true }).click();
  await expect(menu.getByRole("link", { name: "Professional services", exact: true })).toHaveAttribute("href", "/services");
  await page.keyboard.press("Escape");
  await expect(page.locator("details.mobile-nav")).not.toHaveAttribute("open", "");
  await page.getByRole("searchbox", { name: "Search lessons, projects and services" }).fill("online store");
  await page.getByRole("button", { name: "Find resources" }).click();
  await expect(page).toHaveURL(/\/discover\?q=online\+store/);
  await expect(page.getByRole("link", { name: "Build an online store template", exact: true })).toHaveAttribute("href", "/engineering/storefront");
});

test("service choices connect to truthful free examples before enquiry", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, example] of [["websites", "/studio/website"], ["commerce", "/engineering/storefront"], ["products", "/engineering/product"]]) {
    await page.goto(`/services/${route}`);
    const proof = page.locator(".ej-service-proof");
    await expect(proof.locator("a")).toHaveAttribute("href", example);
    await expect(proof).toContainText("not a completed client engagement");
    await expect(page.getByRole("link", { name: "Prepare a project enquiry" })).toHaveAttribute("href", "#project-enquiry");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

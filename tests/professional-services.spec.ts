import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const routes = ["websites", "commerce", "products", "business", "organizations", "guidance"];

async function fillWebsiteDraft(page: Page) {
  await page.getByRole("button", { name: "Use detailed brief", exact: true }).click();
  await page.getByLabel("What would you like?").selectOption("quotation");
  await page.getByLabel("Organization or audience type").selectOption("church");
  await page.getByLabel("Current project stage").selectOption("planning");
  await page.getByLabel("Project title").fill("Fictional community church website");
  await page.getByLabel("What should the project achieve?").fill("Help visitors find public service times and directions with accessible mobile navigation.");
  await page.getByRole("checkbox", { name: "New public website", exact: true }).check();
  await page.getByRole("checkbox", { name: "Content, pages and updates", exact: true }).check();
  await page.getByLabel("Additional context (optional)").fill("Fictional case using approved sample content.");
  await page.getByLabel("Preferred timeframe").selectOption("quarter");
  await page.getByLabel("Budget status").selectOption("range");
  await page.getByLabel("Indicative budget and currency").fill("NGN 100000-200000 (fictional)");
  await page.getByRole("checkbox", { name: /I confirm that this draft is non-confidential/ }).check();
  await page.getByRole("button", { name: "Review enquiry draft" }).click();
}

test("professional service catalogue, detail pages and roadmap connections resolve on mobile", async ({ page, request }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/services");
  await expect(page.getByRole("list", { name: "Professional service catalogue" }).getByRole("link")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const id of routes) {
    await page.goto(`/services/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("button", { name: "Review enquiry draft" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Quick brief" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Scope boundaries" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(sitemap).toContain(`/services/${id}</loc>`);
    const links = await page.locator("main a[href^='/']").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
    for (const href of new Set(links)) if (href) expect((await request.get(href)).ok(), href).toBeTruthy();
  }
  for (const [roadmap, service] of [["website", "websites"], ["product", "products"], ["idea", "business"], ["organization", "organizations"], ["skills", "guidance"], ["business", "business"]]) {
    await page.goto(`/start/${roadmap}`);
    await expect(page.getByRole("link", { name: "Explore related professional services" })).toHaveAttribute("href", `/services/${service}`);
  }
  await page.goto("/studio/website");
  await expect(page.getByRole("link", { name: "Explore related professional services" })).toHaveAttribute("href", "/services/websites");
  await page.goto("/discover?q=website+design+development");
  await expect(page.getByRole("link", { name: "Website design & development", exact: true })).toHaveAttribute("href", "/services/websites");
});

test("quotation draft validates, reviews, downloads, edits and does not submit or persist on preview", async ({ page }) => {
  let posts = 0;
  page.on("request", (request) => { if (request.method() === "POST" && request.url().includes("/api/contact")) posts += 1; });
  await page.goto("/services/websites");
  await page.getByRole("button", { name: "Review enquiry draft" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Describe the intended outcome in at least 20 characters.");
  await fillWebsiteDraft(page);
  await expect(page.getByRole("heading", { name: "Your prepared enquiry" })).toBeFocused();
  const brief = page.locator("main pre");
  await expect(brief).toContainText("Scope and quotation request");
  await expect(brief).toContainText("Church or faith organization");
  await expect(brief).toContainText("NGN 100000-200000 (fictional)");
  await expect(brief).toContainText("not a quotation, agreement, order");
  const correspondence = page.getByRole("region", { name: "Send for review" });
  await expect(correspondence).toContainText("The website contact form is currently unavailable");
  await expect(correspondence.getByRole("link", { name: "Contact Evans Jep by email" })).toHaveAttribute("href", "/contact");
  await expect(correspondence.getByRole("link", { name: "Open email app" })).toHaveAttribute("href", "mailto:hello@evansjep.com");
  await expect(page.getByRole("button", { name: "Send message" })).toHaveCount(0);
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download enquiry", exact: true }).click();
  const download = await file;
  expect(download.suggestedFilename()).toBe("evans-jep-websites-enquiry.txt");
  expect(await readFile(await download.path(), "utf8")).toContain("Fictional community church website");
  const handoff = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download project readiness checklist" }).click();
  const checklist = await handoff;
  expect(checklist.suggestedFilename()).toBe("evans-jep-websites-project-readiness.txt");
  expect(await readFile(await checklist.path(), "utf8")).toContain("[ ] Handover & support");
  await page.getByRole("button", { name: "Edit requirements" }).click();
  await expect(page.getByLabel("Project title")).toHaveValue("Fictional community church website");
  await page.getByLabel("Project title").fill("Revised fictional title");
  await page.getByLabel("Budget status").selectOption("review");
  await expect(page.getByLabel("Indicative budget and currency")).toHaveCount(0);
  await page.getByRole("button", { name: "Review enquiry draft" }).click();
  await expect(brief).toContainText("Revised fictional title");
  await expect(brief).not.toContainText("NGN 100000-200000");
  expect(await page.evaluate(() => Object.values(localStorage).join(" "))).not.toContain("Revised fictional title");
  expect(await page.evaluate(() => Object.values(sessionStorage).join(" "))).not.toContain("Revised fictional title");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Quick brief" })).toBeVisible();
  await expect(page.getByLabel("What should the project achieve?")).toHaveValue("");
  await expect(page.getByLabel("Project title")).toHaveCount(0);
  await page.getByRole("button", { name: "Use detailed brief", exact: true }).click();
  await expect(page.getByLabel("Project title")).toHaveValue("");
  await expect(page.getByLabel("Budget status")).toHaveValue("");
  expect(posts).toBe(0);
});

test("quick enquiry requires only the essentials and optional scope stays private", async ({ page }) => {
  let posts = 0;
  page.on("request", (request) => { if (request.method() === "POST" && request.url().includes("/api/contact")) posts += 1; });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (value: string) => { Reflect.set(window, "__fixtureCopiedEnquiry", value); },
    } });
  });
  await page.goto("/services/commerce");
  await expect(page.getByRole("link", { name: "Open email app" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Quick brief" })).toBeVisible();
  await expect(page.getByLabel("Project title")).toHaveCount(0);
  await expect(page.getByLabel("Additional context (optional)")).not.toBeVisible();
  await page.getByLabel("What should the project achieve?").fill("Fictional retailer needs a clearer product catalogue and ordering journey.");
  await page.getByLabel("Preferred timeframe").selectOption("quarter");
  await page.getByLabel("Budget status").selectOption("review");
  await page.getByRole("checkbox", { name: /I confirm that this draft is non-confidential/ }).check();
  await page.getByRole("button", { name: "Review enquiry draft" }).click();
  await expect(page.getByRole("heading", { name: "Your prepared enquiry" })).toBeFocused();
  const brief = page.locator("main pre");
  await expect(brief).toContainText("Quick project enquiry");
  await expect(brief).toContainText("To be clarified together");
  await expect(brief).toContainText("Need a scoped quotation first");
  const correspondence = page.getByRole("region", { name: "Send for review" });
  await expect(correspondence).toContainText("Your draft has not been submitted.");
  await expect(correspondence).toContainText("hello@evansjep.com");
  await expect(correspondence.getByRole("link", { name: "Open email app" })).toHaveAttribute("href", "mailto:hello@evansjep.com");
  await expect(correspondence.getByRole("link", { name: "Contact Evans Jep by email" })).toHaveAttribute("href", "/contact");
  await page.getByRole("button", { name: "Copy enquiry", exact: true }).click();
  const reviewedText = await brief.textContent();
  expect(reviewedText).toBeTruthy();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "__fixtureCopiedEnquiry"))).toBe(reviewedText);
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download enquiry", exact: true }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe("evans-jep-commerce-enquiry.txt");
  expect(await readFile(await download.path(), "utf8")).toBe(reviewedText);
  // Inspect the mailto href without opening a real email client or sending anything.
  await page.getByRole("button", { name: "Edit requirements" }).click();
  await page.getByText("Include scope or context (optional)", { exact: true }).click();
  await page.getByRole("checkbox", { name: "Product catalogue or storefront" }).check();
  await page.getByLabel("Additional context (optional)").fill("Synthetic catalogue information only.");
  await page.getByRole("button", { name: "Review enquiry draft" }).click();
  await expect(brief).toContainText("- Product catalogue or storefront");
  await expect(brief).toContainText("Synthetic catalogue information only.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByRole("button", { name: "Send message" })).toHaveCount(0);
  expect(await page.evaluate(() => Object.values(localStorage).join(" ") + Object.values(sessionStorage).join(" "))).not.toContain("Synthetic catalogue information only.");
  expect(posts).toBe(0);
});

test("service surfaces pass automated light and dark accessibility checks", async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const route of ["/services", "/services/websites"]) {
      await page.goto(route);
      let result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(result.violations, `${route} ${colorScheme}`).toEqual([]);
      if (route.endsWith("websites")) {
        await page.getByLabel("What should the project achieve?").fill("A fictional website with accessible public information.");
        await page.getByLabel("Preferred timeframe").selectOption("flexible");
        await page.getByLabel("Budget status").selectOption("review");
        await page.getByRole("checkbox", { name: /I confirm that this draft is non-confidential/ }).check();
        await page.getByRole("button", { name: "Review enquiry draft" }).click();
        result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(result.violations, `quick review ${colorScheme}`).toEqual([]);
        await page.getByRole("button", { name: "Edit requirements" }).click();
        await fillWebsiteDraft(page);
        result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(result.violations, `detailed review ${colorScheme}`).toEqual([]);
      }
    }
  }
});

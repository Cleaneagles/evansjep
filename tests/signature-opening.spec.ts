import { expect, test } from "@playwright/test";

test("the first view is readable, responsive, and never requires waiting for the film", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1363]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const hero = page.locator(".ej-signature-opening");
    await expect(hero.getByRole("heading", { name: "Beyond the surface." })).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole("link", { name: "Explore services" })).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole("link", { name: "Explore my work" })).toBeInViewport({ ratio: 1 });
    await expect(hero.locator("video")).toHaveCount(0);
    await expect(hero.locator(".cinematic-poster")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const header = page.locator(".masthead");
    await expect(header).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(header.getByRole("link", { name: "Work with me" })).toHaveAttribute("href", "/services");
  }
});

test("responsive motion film decodes and swaps source; reduced-motion removes the video", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1363, height: 900 });
  await page.goto("/");
  const video = page.locator(".ej-signature-opening video");
  await expect(video).toHaveAttribute("src", "/media/opening-desktop.mp4");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(1280);
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(video).toHaveAttribute("src", "/media/opening-mobile.mp4");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(720);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(video).toHaveCount(0);
  await expect(page.locator(".ej-opening-visual .cinematic-poster")).toBeVisible();
});

import { expect, test } from "@playwright/test";

test("default account page and member APIs fail closed", async ({ page, request }) => {
  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "Member account" })).toBeVisible();
  await expect(page.getByText("Member account services are not available yet.")).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  expect((await page.context().cookies()).some((cookie) => cookie.name === "ej_review_session")).toBe(
    false,
  );
  const account = await request.get("/account");
  expect(account.headers()["referrer-policy"]).toBe("no-referrer");

  for (const path of [
    "/api/member/auth",
    "/api/member/profile",
    "/api/member/catalogue",
    "/api/member/download/book-a",
  ]) {
    const result = await request.get(path);
    expect(result.status()).toBe(503);
    expect(result.headers()["cache-control"]).toContain("no-store");
    expect(result.headers()["set-cookie"]).toBeUndefined();
    expect(await result.json()).toEqual({ error: "Member services are not available." });
  }
  for (const path of ["/api/member/auth", "/api/member/profile"]) {
    const result = await request.post(path, { data: { action: "signup", role: "admin" } });
    expect(result.status()).toBe(503);
    expect(result.headers()["set-cookie"]).toBeUndefined();
  }
});

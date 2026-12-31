import assert from "node:assert/strict";
import test from "node:test";
import { fixedEndings, publicShareUrl, registeredDetailFamily, resolveEnding } from "../lib/page-endings.ts";

const origin = "https://www.evansjep.com";
const registered = { "/engineering/architecture": "learning", "/start/business": "roadmap", "/templates/service-business": "practice", "/products/business-launch-kit": "practice", "/products/commerce-launch-kit": "practice", "/products/brand-identity-kit": "practice", "/products/marketing-launch-kit": "practice", "/products/launch-packages": "practice" } as const;

test("every public closing chapter provides a prompt and relevant next steps without self-links", () => {
  for (const path of Object.keys(fixedEndings)) {
    const ending = resolveEnding(path);
    assert.ok(ending, path);
    assert.ok(ending.prompt.length > 20, path);
    assert.ok(ending.actions.length >= 1, path);
    assert.ok(ending.actions.every(({ href }) => href !== path && href.startsWith("/")), path);
  }
});

test("only exact registered detail routes may share a canonical link", () => {
  assert.equal(publicShareUrl(origin, "/", registered), origin);
  assert.equal(publicShareUrl(origin, "/about", registered), origin + "/about");
  for (const approved of [origin, "https://evansjep.com", "https://evansjep.vercel.app"]) {
    assert.equal(publicShareUrl(approved, "/engineering/architecture", registered), `${approved}/engineering/architecture`);
  }
  assert.equal(publicShareUrl("https://www.evansjep.com.evil.example", "/about"), undefined);
  assert.equal(registeredDetailFamily("/engineering/architecture"), "learning");
  assert.equal(publicShareUrl(origin, "/engineering/unknown", registered), undefined);
  assert.equal(publicShareUrl(origin, "/templates/service-business", registered), origin + "/templates/service-business");
  assert.equal(publicShareUrl(origin, "/templates/unknown", registered), undefined);
  assert.equal(publicShareUrl(origin, "/products/business-launch-kit", registered), `${origin}/products/business-launch-kit`);
  assert.equal(publicShareUrl(origin, "/products/commerce-launch-kit", registered), `${origin}/products/commerce-launch-kit`);
  assert.equal(publicShareUrl(origin, "/products/commerce-launch-kit?draft=private", registered), undefined);
  assert.equal(publicShareUrl(origin, "/products/brand-identity-kit", registered), `${origin}/products/brand-identity-kit`);
  assert.equal(publicShareUrl(origin, "/products/brand-identity-kit?draft=private", registered), undefined);
  assert.equal(publicShareUrl(origin, "/products/marketing-launch-kit", registered), `${origin}/products/marketing-launch-kit`);
  assert.equal(publicShareUrl(origin, "/products/marketing-launch-kit?draft=private", registered), undefined);
  assert.equal(publicShareUrl(origin, "/products/launch-packages", registered), `${origin}/products/launch-packages`);
  assert.equal(publicShareUrl(origin, "/products/launch-packages?draft=private", registered), undefined);
  assert.equal(publicShareUrl(origin, "/products/unknown", registered), undefined);
  assert.equal(publicShareUrl(origin, "/products/business-launch-kit?draft=private", registered), undefined);
  for (const path of ["/account", "/my-library", "/client-workspace", "/administration", "/api/contact", "/editorial-library", "/discover?q=private", "/about#private", "//example.com", "/contact", "/services"]) {
    assert.equal(publicShareUrl(origin, path, registered), undefined, path);
  }
  assert.equal(resolveEnding("/account", { "/account": "learning" }), undefined);
  assert.equal(publicShareUrl("https://preview.example.org", "/about"), undefined);
});

test("category-specific endings differ and known detail pages inherit the appropriate chapter", () => {
  assert.notEqual(resolveEnding("/about")?.title, resolveEnding("/engineering")?.title);
  assert.equal(resolveEnding("/engineering/architecture", registered)?.title, resolveEnding("/engineering")?.title);
  assert.equal(resolveEnding("/start/business", registered)?.title, resolveEnding("/start")?.title);
  assert.equal(resolveEnding("/engineering/not-a-real-lesson", registered), undefined);
});

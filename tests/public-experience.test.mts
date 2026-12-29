import assert from "node:assert/strict";
import test from "node:test";
import { fixedEndings, publicShareUrl, registeredDetailFamily, resolveEnding } from "../lib/page-endings.ts";

const origin = "https://evansjep.vercel.app";
const registered = { "/engineering/architecture": "learning", "/start/business": "roadmap" } as const;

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
  assert.equal(publicShareUrl("https://evansjep.com", "/engineering/architecture", registered), "https://evansjep.com/engineering/architecture");
  assert.equal(registeredDetailFamily("/engineering/architecture"), "learning");
  assert.equal(publicShareUrl(origin, "/engineering/unknown", registered), undefined);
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

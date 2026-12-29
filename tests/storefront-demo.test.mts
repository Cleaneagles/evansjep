import assert from "node:assert/strict";
import test from "node:test";
import { changeQuantity, demoProducts, quantityLimit, summarizeBasket, type DemoBasket } from "../lib/storefront-demo.ts";
import { createStorefrontDocument } from "../lib/storefront-document.ts";

test("sample storefront uses bounded local quantities and exact integer prices", () => {
  let basket: DemoBasket = {};
  for (let i = 0; i < 20; i++) basket = changeQuantity(basket, "notebook", 1);
  assert.equal(basket.notebook, quantityLimit);
  basket = changeQuantity(basket, "tote", 1);
  assert.deepEqual(summarizeBasket(basket), { count: 10, total: 37500 });
  for (let i = 0; i < 20; i++) basket = changeQuantity(basket, "notebook", -1);
  assert.deepEqual(summarizeBasket(basket), { count: 1, total: 6000 });
  assert.equal(summarizeBasket({}).total, 0);
});

test("portable starter contains the real synthetic data and no external assets", () => {
  const html = createStorefrontDocument();
  for (const product of demoProducts) {
    assert.ok(html.includes(product.name));
    assert.ok(html.includes(`"price":${product.price}`));
  }
  assert.ok(html.startsWith("<!doctype html>"));
  assert.doesNotMatch(html, /https?:\/\/|fetch\(|localStorage|sessionStorage|<form/i);
  assert.match(html, /No network requests, checkout, persistence or customer data/);
});

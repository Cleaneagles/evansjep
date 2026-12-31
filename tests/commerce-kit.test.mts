import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Script, runInNewContext } from "node:vm";
import test from "node:test";
import { buildCommerceArchive, commercePackageFiles, renderCommerceStorefront } from "../lib/commerce-kit-archive.ts";
import { commerceInventory, commerceIssues, createCommerceDraft, newCommerceItem, nextCommerceItemId, readCommerceDraft, validCommerceImage } from "../lib/commerce-kit.ts";
import { commerceStorefrontHash, commerceStorefrontScript } from "../lib/commerce-storefront-script.ts";

function fixture() {
  const draft = createCommerceDraft();
  draft.store = { name: "North Supply", headline: "Useful essentials", introduction: "Our catalogue", fulfillment: "Confirm delivery", email: "contact@example.com" };
  draft.delivery = "250";
  draft.products = [
    { ...newCommerceItem("item-1"), sku: "cable-1", name: "USB cable", description: "USB-C cable", price: "1000.25", cost: "600.10", stock: "2" },
    { ...newCommerceItem("item-2"), sku: "CASE-2", name: "Case", description: "Protective case", price: "500", cost: "321.57", stock: "0" },
  ];
  return draft;
}

test("blank and partially complete projects save, but cannot become a storefront", () => {
  const blank = createCommerceDraft();
  assert.deepEqual(readCommerceDraft(blank), blank);
  assert.ok(commerceIssues(blank).length > 5);
  assert.equal(commerceInventory(blank), undefined);
  assert.throws(() => buildCommerceArchive(blank));
  assert.equal(nextCommerceItemId(blank), "item-2");
});

test("integer minor units produce exact costs, contribution and snapshot totals", () => {
  const model = commerceInventory(fixture());
  assert.ok(model);
  assert.equal(model.units, 2);
  assert.equal(model.stockCost, 120020);
  assert.equal(model.potentialSales, 200050);
  assert.equal(model.potentialContribution, 80030);
  assert.equal(model.products[0].contribution, 40015);
  assert.equal(model.products[0].sku, "CABLE-1");
  assert.equal(model.delivery, 25000);
});

test("project import rejects malformed version, duplicate IDs, unknown currencies and oversized data", () => {
  const draft = fixture();
  for (const raw of [{ ...draft, version: 2 }, { ...draft, kind: "business" }, { ...draft, currency: "BTC" }, { ...draft, products: [] }, { ...draft, products: [draft.products[0], draft.products[0]] }, { ...draft, store: { ...draft.store, name: "x".repeat(81) } }, { ...draft, products: Array(9).fill(draft.products[0]) }]) {
    assert.equal(readCommerceDraft(raw), undefined);
  }
  assert.deepEqual(readCommerceDraft({ ...draft, unexpected: "discard" }), draft);
});

test("unique SKU, supported number bounds and image descriptions are required", () => {
  const draft = fixture();
  draft.products[1].sku = "Cable-1";
  draft.products[0].price = "0";
  draft.products[0].stock = "10001";
  draft.products[0].cost = "-1";
  draft.delivery = "0.001";
  assert.match(commerceIssues(draft).join("\n"), /SKU must be unique/);
  assert.match(commerceIssues(draft).join("\n"), /positive selling price/);
  assert.match(commerceIssues(draft).join("\n"), /whole stock quantity/);
  assert.match(commerceIssues(draft).join("\n"), /non-negative private unit cost/);
  const image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jv1sAAAAASUVORK5CYII=";
  assert.equal(validCommerceImage(image), true);
  assert.equal(validCommerceImage("https://example.com/product.png"), false);
  assert.equal(validCommerceImage("data:image/svg+xml;base64,PHN2Zz4="), false);
  const valid = fixture(); valid.products[0].image = image;
  assert.match(commerceIssues(valid).join("\n"), /describe the product image/);
  valid.products[0].alt = "USB cable";
  assert.ok(commerceInventory(valid));
});

test("public HTML escapes arbitrary user text and excludes private unit costs; CSV neutralizes formulas", () => {
  const draft = fixture();
  draft.products[0].name = '=HYPERLINK("https://example.com")';
  draft.store.headline = '<script>alert("untrusted")</script>';
  const files = commercePackageFiles(draft);
  const index = files.find((file) => file.name === "index.html")?.text || "";
  const csv = files.find((file) => file.name === "inventory.csv")?.text || "";
  assert.ok(index.includes("&lt;script&gt;"));
  assert.ok(!index.includes('<script>alert("untrusted")'));
  assert.ok(!index.includes("600.10"));
  assert.ok(!index.includes("321.57"));
  assert.ok(!index.includes("60010"));
  assert.ok(csv.includes("600.10"));
  assert.ok(csv.includes("'=HYPERLINK("));
  assert.ok(csv.includes('""https://example.com""'));
  assert.ok(index.includes("mailto:contact@example.com"));
  const preview = renderCommerceStorefront(draft, "preview");
  assert.ok(!preview.includes("mailto:"));
  assert.ok(preview.includes('data-preview="true"'));
  assert.equal(createHash("sha256").update(commerceStorefrontScript).digest("base64"), commerceStorefrontHash);
  assert.ok(index.includes(`script-src 'sha256-${commerceStorefrontHash}'`));
  assert.ok(index.includes("<script>" + commerceStorefrontScript + "</script>"));
  assert.doesNotThrow(() => new Script(commerceStorefrontScript));
});

test("archive has six stable root files, deterministic bytes and expected local records", () => {
  const draft = fixture();
  const bytes = Buffer.from(buildCommerceArchive(draft));
  assert.deepEqual(bytes, Buffer.from(buildCommerceArchive(draft)));
  const names: string[] = [];
  const files = new Map<string, string>();
  let offset = 0;
  while (bytes.readUInt32LE(offset) === 0x04034b50) {
    const size = bytes.readUInt32LE(offset + 18);
    const length = bytes.readUInt16LE(offset + 26);
    const name = bytes.toString("utf8", offset + 30, offset + 30 + length);
    const start = offset + 30 + length + bytes.readUInt16LE(offset + 28);
    names.push(name); files.set(name, bytes.toString("utf8", start, start + size)); offset = start + size;
  }
  assert.deepEqual(names, ["index.html", "project.json", "inventory.csv", "order-handling.txt", "launch-checklist.txt", "README.md"]);
  assert.deepEqual(JSON.parse(files.get("project.json") || ""), draft);
  assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
});

class FixtureElement {
  dataset: Record<string, string> = {};
  textContent = "";
  disabled = false;
  value = "";
  children: FixtureElement[] = [];
  selectors = new Map<string, FixtureElement>();
  handler: (() => void) | undefined;
  querySelector(selector: string) { return this.selectors.get(selector); }
  replaceChildren() { this.children = []; }
  append(item: FixtureElement) { this.children.push(item); }
  addEventListener(event: string, handler: () => void) { if (event === "click") this.handler = handler; }
  click() { if (!this.disabled) this.handler?.(); }
}

test("the exact exported script caps quantities, applies delivery once and clears the cart", () => {
  const model = commerceInventory(fixture());
  assert.ok(model);
  const root = new FixtureElement();
  root.dataset = { currency: model.currency, delivery: String(model.delivery), preview: "true" };
  const cards = model.products.map((product) => {
    const card = new FixtureElement();
    card.dataset = { sku: product.sku, price: String(product.price), stock: String(product.stock) };
    const heading = new FixtureElement(); heading.textContent = product.name; card.selectors.set("h3", heading);
    for (const selector of ["[data-minus]", "[data-plus]", "[data-quantity]"]) card.selectors.set(selector, new FixtureElement());
    return card;
  });
  const ids = new Map<string, FixtureElement>([["storefront", root]]);
  for (const id of ["store-name", "basket-items", "subtotal", "delivery", "total", "order-summary", "download-order", "clear-basket"]) ids.set(id, new FixtureElement());
  runInNewContext(commerceStorefrontScript, { document: { getElementById: (id: string) => ids.get(id), querySelectorAll: () => cards, createElement: () => new FixtureElement() } });
  const plus = cards[0].selectors.get("[data-plus]");
  assert.ok(plus);
  assert.equal(cards[1].selectors.get("[data-plus]")?.disabled, true);
  plus.click(); plus.click(); plus.click();
  assert.equal(cards[0].selectors.get("[data-quantity]")?.textContent, "2");
  assert.equal(plus.disabled, true);
  assert.match(ids.get("subtotal")?.textContent || "", /2,000\.50/);
  assert.match(ids.get("total")?.textContent || "", /2,250\.50/);
  assert.match(ids.get("order-summary")?.value || "", /ORDER REQUEST — NOT CONFIRMED/);
  assert.equal(ids.get("download-order")?.disabled, true);
  cards[0].selectors.get("[data-minus]")?.click();
  assert.match(ids.get("total")?.textContent || "", /1,250\.25/);
  ids.get("clear-basket")?.click();
  assert.match(ids.get("total")?.textContent || "", /0\.00/);
  assert.equal(ids.get("order-summary")?.value, "");
  assert.equal(plus.disabled, false);
});

import { formatBusinessMoney } from "./business-kit.ts";
import { escapeWebsiteText } from "./website-kit.ts";
import { commerceInventory, type CommerceDraft, readCommerceDraft } from "./commerce-kit.ts";
import { commerceStorefrontHash, commerceStorefrontScript } from "./commerce-storefront-script.ts";
import { buildTextArchive, type ArchiveFile } from "./zip-archive.ts";

const themes = {
  mineral: { ink: "#183940", background: "#f3f6f5", accent: "#183940", surface: "#ffffff" },
  ink: { ink: "#1e2631", background: "#f6f4ef", accent: "#283347", surface: "#ffffff" },
  forest: { ink: "#234639", background: "#f3f4eb", accent: "#315a48", surface: "#ffffff" },
};

const storefrontCss = `
*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui,sans-serif;color:var(--ink);background:var(--background);overflow-wrap:anywhere}h1,h2,h3,p{margin:0}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.1}h1{font-size:clamp(2.5rem,7vw,5rem)}h2{font-size:clamp(1.7rem,4vw,2.7rem)}h3{font-size:1.25rem}a{color:inherit;text-underline-offset:.2em}button,input,textarea{font:inherit}button,a,textarea{outline-offset:4px}button:focus-visible,a:focus-visible,textarea:focus-visible{outline:3px solid currentColor}button{min-height:44px;padding:.6rem .85rem;background:var(--accent);color:#fff;border:1px solid var(--accent);border-radius:4px;font-weight:650;cursor:pointer}button:disabled{opacity:.58;cursor:not-allowed}header,main,footer{width:min(calc(100% - 2rem),72rem);margin-inline:auto}header{padding:1.2rem 0;border-bottom:1px solid #a1b3ac;display:flex;gap:1rem;align-items:center;justify-content:space-between;flex-wrap:wrap}header nav{display:flex;flex-wrap:wrap;gap:1rem}main{display:grid;gap:2.3rem;padding-block:2rem}.hero{background:var(--surface);padding:clamp(1.5rem,6vw,4rem);display:grid;gap:1rem;border-top:4px solid var(--accent)}.hero p{max-width:70ch}.eyebrow{font-size:.85rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em}.section{display:grid;gap:1rem}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem}.product{background:var(--surface);padding:1rem;border:1px solid #a1b3ac;display:grid;align-content:start;gap:.75rem;min-width:0}.product img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#f0f1ed}.price{font-size:1.3rem;font-weight:700}.stock,.note{font-size:.88rem}.quantity{display:flex;gap:.55rem;align-items:center;flex-wrap:wrap}.quantity button{min-width:44px}.quantity output{min-width:2rem;text-align:center;font-weight:700}.basket{background:var(--surface);border:1px solid #a1b3ac;padding:clamp(1rem,3vw,2rem);display:grid;gap:1rem}.basket ul{margin:0;padding-left:1.3rem}dl{margin:0;display:grid;gap:.4rem}dl div{display:flex;justify-content:space-between;gap:.75rem;flex-wrap:wrap}dd{margin:0;font-weight:700}.grand{border-top:1px solid #a1b3ac;padding-top:.65rem}textarea{width:100%;min-height:12rem;padding:.7rem;background:#fff;color:var(--ink);border:1px solid #708583;resize:vertical}.actions{display:flex;gap:.6rem;flex-wrap:wrap}footer{padding:1.25rem 0;border-top:1px solid #a1b3ac}.skip{position:absolute;left:-9999px}.skip:focus{left:1rem;top:1rem;background:white;padding:1rem;z-index:2}
@media(max-width:440px){header,main,footer{width:calc(100% - 1rem)}main{gap:1.6rem}.actions button{width:100%}}
`;

export function renderCommerceStorefront(raw: CommerceDraft, mode: "preview" | "export" = "export"): string {
  const draft = readCommerceDraft(raw);
  const inventory = draft && commerceInventory(draft);
  if (!draft || !inventory) throw new Error("Complete the catalogue before rendering.");
  const e = escapeWebsiteText;
  const theme = themes[draft.theme];
  const preview = mode === "preview";
  const href = (fragment: string) => preview ? `about:srcdoc#${fragment}` : `#${fragment}`;
  const price = (minor: number) => e(formatBusinessMoney(minor, draft.currency));
  const products = inventory.products.map((item) => `<article class="product" data-product data-sku="${e(item.sku)}" data-price="${item.price}" data-stock="${item.stock}">
${item.image ? `<img src="${e(item.image)}" alt="${e(item.alt)}" loading="lazy">` : ""}
<p class="eyebrow">${e(item.sku)}</p><h3>${e(item.name)}</h3><p>${e(item.description)}</p><p class="price">${price(item.price)}</p><p class="stock">${item.stock ? `${item.stock} shown in this catalogue snapshot` : "Not currently available in this snapshot"}</p>
<div class="quantity"><button type="button" data-minus aria-label="Remove one ${e(item.name)} (${e(item.sku)})" disabled>−</button><output data-quantity aria-label="Basket quantity for ${e(item.sku)}">0</output><button type="button" data-plus aria-label="Add one ${e(item.name)} (${e(item.sku)})"${item.stock ? "" : " disabled"}>+</button></div></article>`).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${commerceStorefrontHash}'; img-src data:; base-uri 'none'; form-action 'none'; connect-src 'none'"><title>${e(draft.store.name.trim())}</title>${preview ? '<meta name="robots" content="noindex, nofollow">' : ""}
<style>:root{--ink:${theme.ink};--background:${theme.background};--accent:${theme.accent};--surface:${theme.surface}}${storefrontCss}</style></head>
<body><a class="skip" href="${href("storefront")}">Skip to content</a><header><strong id="store-name">${e(draft.store.name.trim())}</strong><nav aria-label="Store navigation"><a href="${href("catalogue")}">Products</a><a href="${href("basket")}">Basket</a><a href="${href("delivery-info")}">Delivery</a></nav></header>
<main id="storefront" data-currency="${draft.currency}" data-delivery="${inventory.delivery}" data-preview="${preview}">
<section class="hero"><p class="eyebrow">Product catalogue</p><h1>${e(draft.store.headline.trim())}</h1><p>${e(draft.store.introduction.trim())}</p></section>
<section class="section" id="catalogue" aria-labelledby="catalogue-heading"><h2 id="catalogue-heading">Shop the catalogue</h2><p class="note">Prices and quantities are a published snapshot. Confirm availability with the seller before placing an order.</p><div class="grid">${products}</div></section>
<section class="basket" id="basket" aria-labelledby="basket-heading"><h2 id="basket-heading">Your basket</h2><ul id="basket-items" aria-live="polite"><li>Your basket is empty.</li></ul>
<dl><div><dt>Subtotal</dt><dd id="subtotal">${price(0)}</dd></div><div><dt>Estimated delivery</dt><dd id="delivery">${price(0)}</dd></div><div class="grand"><dt>Estimated total</dt><dd id="total" aria-live="polite">${price(0)}</dd></div></dl>
<label for="order-summary">Order request draft</label><textarea id="order-summary" readonly placeholder="Add products to prepare a request."></textarea>
<div class="actions"><button id="clear-basket" type="button" disabled>Clear basket</button><button id="download-order" type="button" disabled>Download order request</button></div><p class="note">${preview ? "Preview: test basket quantities and totals. Order download works only in the exported storefront." : "Download your request and send it to the seller yourself. No payment, order submission or stock reservation occurs here."}</p></section>
<section class="section" id="delivery-info"><h2>Delivery and collection</h2><p>${e(draft.store.fulfillment.trim())}</p><p>${draft.store.email.trim() ? preview ? `Contact: ${e(draft.store.email.trim())}` : `<a href="mailto:${e(draft.store.email.trim())}">${e(draft.store.email.trim())}</a>` : "Contact the seller through their confirmed public channel."}</p></section>
<noscript><p>JavaScript is required for basket calculations. Catalogue information remains readable.</p></noscript></main><footer>${e(draft.store.name.trim())} · Confirm the final order directly with the seller.</footer>
<script>${commerceStorefrontScript}</script></body></html>`;
}

// Text fields are always prefixed with an apostrophe before CSV quoting. This
// deliberately prevents spreadsheet interpretation of arbitrary user formulas.
function csvText(value: string): string {
  return `"${`'${value.replaceAll('"', '""')}`}"`;
}
function amount(minor: number): string { return (minor / 100).toFixed(2); }

export function commercePackageFiles(raw: CommerceDraft): ArchiveFile[] {
  const draft = readCommerceDraft(raw);
  const model = draft && commerceInventory(draft);
  if (!draft || !model) throw new Error("Complete the commerce project before exporting.");
  const header = "SKU,Product name,Currency,Stock,Unit selling price,Private unit cost,Unit contribution,Gross margin percent,Inventory cost,Potential sales";
  const rows = model.products.map((item) => [csvText(item.sku), csvText(item.name), draft.currency, item.stock, amount(item.price), amount(item.cost), amount(item.contribution), item.margin.toFixed(2), amount(item.inventoryCost), amount(item.potentialSales)].join(","));
  return [
    { name: "index.html", text: renderCommerceStorefront(draft) },
    { name: "project.json", text: `${JSON.stringify(draft, null, 2)}\n` },
    { name: "inventory.csv", text: `${[header, ...rows].join("\r\n")}\r\n` },
    { name: "order-handling.txt", text: [
      "MANUAL ORDER HANDLING — WORKING PROCESS", "", "1. Review a received order request; do not treat it as a paid or confirmed order.",
      "2. Confirm actual stock, final price, taxes, delivery, contact details and mutually acceptable terms.",
      "3. Arrange payment independently through your authorized provider. Never ask for card details in an email or file.",
      "4. Record the confirmed transaction in your own secure records and revise the project stock after fulfillment or cancellation.",
      "5. Export and publish a refreshed index.html when prices or stock change. The static page does not synchronize inventory.",
      "6. Handle customer information, returns and complaints through appropriate secure processes.",
    ].join("\n") },
    { name: "launch-checklist.txt", text: [
      "COMMERCE LAUNCH CHECKLIST — NOT CERTIFICATION", "", "[ ] Confirm product details, actual prices, stock, imagery rights and delivery terms.",
      "[ ] Verify applicable registration, tax, consumer and privacy obligations with qualified sources.",
      "[ ] Test basket totals, out-of-stock items and order-request download on phone and desktop.",
      "[ ] Verify the seller contact channel and actual fulfillment process.", "[ ] Keep costs/project/private records out of the public web root.",
      "[ ] Publish only the authorized index.html, verify HTTPS and update when stock changes.", "[ ] Review actual demand, costs, returns and cash flow before expanding.",
    ].join("\n") },
    { name: "README.md", text: [
      "# Digital Commerce Launch Kit", "", "Open index.html offline in a modern browser. The storefront is an independent responsive catalogue, stock-capped basket calculator and downloadable order-request generator. No account or payment is required to use it.", "",
      "To update the catalogue, reopen project.json in the Evans Jep kit, edit and export again. inventory.csv is a private numeric snapshot with apostrophe-prefixed text fields to prevent spreadsheet formula interpretation. It contains unit costs; do not publish it or project.json. Publish only index.html after review.", "",
      "All entered amounts are user estimates/inputs. Gross margin ignores fixed costs, taxes, delivery and other charges. Potential sales assume every listed unit is sold at the entered price; neither demand nor sales are predicted. Delivery estimate is applied once to a nonempty basket. Actual availability, tax and final terms require seller confirmation.", "",
      "The storefront does not process payments, submit orders, reserve inventory, collect customer information or synchronize stock. Cart state resets on reload. Follow order-handling.txt and launch-checklist.txt before public use.", "",
      "Free starter for independent preparation; confirm the published usage and redistribution terms before redistributing the kit as a product.",
    ].join("\n") },
  ];
}

export function buildCommerceArchive(draft: CommerceDraft): Uint8Array<ArrayBuffer> {
  return buildTextArchive(commercePackageFiles(draft));
}

import { demoCurrency, demoProducts, quantityLimit } from "./storefront-demo.ts";

// Portable offline HTML teaching artifact generated solely from the fixed synthetic catalogue.
export function createStorefrontDocument() {
  const cards = demoProducts.map(product => `<li><div class="tile ${product.tone}"><span></span></div><p>${product.category}</p><h2>${product.name}</h2><p>${product.description}</p><strong>${demoCurrency(product.price)}</strong><div class="controls"><button data-id="${product.id}" data-delta="-1" aria-label="Remove ${product.name}" disabled>−</button><output id="qty-${product.id}" aria-label="${product.name} quantity">0</output><button data-id="${product.id}" data-delta="1" aria-label="Add ${product.name}">+</button></div></li>`).join("");
  const catalogue = JSON.stringify(demoProducts.map(({ id, price }) => ({ id, price })));
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Storefront starter — Evans Jep learning example</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f4ee;color:#1b2723;font:16px/1.55 system-ui,sans-serif}main{width:min(100%,760px);margin:auto;padding:24px}header{border-bottom:1px solid #88948c;padding-bottom:16px}header p{margin:4px 0}h1{font:400 clamp(32px,8vw,54px)/1.05 Georgia,serif;margin:20px 0 8px}h2{font-size:18px;margin:4px 0}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}li{background:white;border:1px solid #ccd0c9;padding:12px;min-width:0}li p{margin:5px 0}.tile{display:grid;place-items:center;aspect-ratio:4/3;margin-bottom:10px}.sage{background:#dce4da}.sand{background:#e8ddc9}.tile span{width:40%;height:70%;background:#8caa96;border-radius:3px;box-shadow:5px 5px 0 #5a786a}.sand span{background:#b29c76;box-shadow:none;border-radius:4px 4px 14px 14px;height:48%;position:relative}.sand span:before{content:"";position:absolute;bottom:99%;left:25%;width:50%;height:30%;border:3px solid #927d5b;border-bottom:0;border-radius:12px 12px 0 0}.controls{display:flex;align-items:center;gap:8px;margin-top:12px}button{font:inherit;min-height:44px;min-width:44px;border:1px solid #1b2723;border-radius:4px;background:#1b2723;color:white;padding:8px;cursor:pointer}button:disabled{background:#e5e8e2;color:#48564e;border-color:#9aa69e;cursor:default}button:focus-visible{outline:3px solid #156c83;outline-offset:3px}.summary{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;border-top:1px solid #88948c;padding-top:14px}small{display:block}@media(max-width:380px){main{padding:16px}ul{grid-template-columns:1fr}}
</style></head><body><main><header><strong>FORM &amp; FIELD</strong><p>Fictional storefront · Sample prices in NGN</p></header><h1>Everyday essentials.</h1><p>Practice catalogue design, quantity controls and basket calculations. No orders or payments.</p><ul>${cards}</ul><div class="summary"><p id="summary" role="status">Subtotal (0): ₦0</p><button id="clear" disabled>Clear bag</button></div><noscript><p>Enable JavaScript to try the basket. The sample catalogue remains readable.</p></noscript><footer><small>Evans Jep Engineering Library · Original educational starter. No network requests, checkout, persistence or customer data.</small></footer></main>
<script>
"use strict";
const catalog = ${catalogue};
const quantities = Object.fromEntries(catalog.map(product => [product.id, 0]));
const limit = ${quantityLimit};
function render() {
  let count = 0, total = 0;
  for (const {id, price} of catalog) {
    const quantity = quantities[id];
    count += quantity; total += quantity * price;
    document.getElementById("qty-" + id).textContent = quantity;
    for (const button of document.querySelectorAll("button[data-id]")) {
      if (button.dataset.id === id) button.disabled = button.dataset.delta === "-1" ? quantity === 0 : quantity === limit;
    }
  }
  document.getElementById("summary").textContent = "Subtotal (" + count + "): ₦" + total.toLocaleString("en-NG");
  document.getElementById("clear").disabled = count === 0;
}
for (const button of document.querySelectorAll("button[data-id]")) {
  button.addEventListener("click", () => {
    const id = button.dataset.id;
    if (!Object.hasOwn(quantities, id)) return;
    const delta = button.dataset.delta === "1" ? 1 : -1;
    quantities[id] = Math.max(0, Math.min(limit, quantities[id] + delta));
    render();
  });
}
document.getElementById("clear").addEventListener("click", () => {
  for (const {id} of catalog) quantities[id] = 0;
  render();
});
render();
</script></body></html>`;
}

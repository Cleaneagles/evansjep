// Fixed script. User-controlled text is placed in escaped HTML only, never
// interpolated into this program. The CSP hash is verified by the unit suite.
export const commerceStorefrontScript = String.raw`(() => {
  "use strict";
  const root = document.getElementById("storefront");
  const currency = root.dataset.currency;
  const delivery = Number(root.dataset.delivery);
  const rows = [...document.querySelectorAll("[data-product]")].map((card) => ({
    card, sku: card.dataset.sku, name: card.querySelector("h3").textContent,
    price: Number(card.dataset.price), stock: Number(card.dataset.stock), quantity: 0,
    minus: card.querySelector("[data-minus]"), plus: card.querySelector("[data-plus]"),
    counter: card.querySelector("[data-quantity]")
  }));
  const money = (minor) => new Intl.NumberFormat("en", {
    style: "currency", currency, currencyDisplay: "code",
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(minor / 100);
  const items = document.getElementById("basket-items");
  const subtotalNode = document.getElementById("subtotal");
  const deliveryNode = document.getElementById("delivery");
  const totalNode = document.getElementById("total");
  const summary = document.getElementById("order-summary");
  const download = document.getElementById("download-order");
  const clear = document.getElementById("clear-basket");
  const preview = root.dataset.preview === "true";
  function render() {
    let subtotal = 0;
    let count = 0;
    const lines = [];
    items.replaceChildren();
    for (const row of rows) {
      row.counter.textContent = String(row.quantity);
      row.minus.disabled = row.quantity === 0;
      row.plus.disabled = row.quantity >= row.stock;
      if (!row.quantity) continue;
      const amount = row.quantity * row.price;
      subtotal += amount; count += row.quantity;
      const listItem = document.createElement("li");
      listItem.textContent = row.quantity + " × " + row.name + " — " + money(amount);
      items.append(listItem);
      lines.push(row.sku + " | " + row.name.replace(/[\r\n]/g, " ") + " | " + row.quantity + " × " + money(row.price) + " = " + money(amount));
    }
    if (!count) {
      const empty = document.createElement("li"); empty.textContent = "Your basket is empty."; items.append(empty);
    }
    const shipping = count ? delivery : 0;
    subtotalNode.textContent = money(subtotal);
    deliveryNode.textContent = money(shipping);
    totalNode.textContent = money(subtotal + shipping);
    summary.value = count ? [
      "ORDER REQUEST — NOT CONFIRMED", "Store: " + document.getElementById("store-name").textContent,
      "Currency: " + currency, "", ...lines, "",
      "Subtotal: " + money(subtotal), "Estimated delivery: " + money(shipping),
      "Estimated total: " + money(subtotal + shipping), "",
      "Confirm availability, final price, delivery, taxes and payment arrangements with the seller.",
      "No order has been submitted, inventory reserved or payment collected."
    ].join("\n") : "";
    clear.disabled = !count;
    download.disabled = preview || !count;
  }
  for (const row of rows) {
    row.plus.addEventListener("click", () => { if (row.quantity < row.stock) row.quantity += 1; render(); });
    row.minus.addEventListener("click", () => { if (row.quantity > 0) row.quantity -= 1; render(); });
  }
  clear.addEventListener("click", () => { for (const row of rows) row.quantity = 0; render(); });
  download.addEventListener("click", () => {
    if (preview || !summary.value) return;
    const url = URL.createObjectURL(new Blob([summary.value], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "order-request.txt";
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  render();
})();`;
export const commerceStorefrontHash = "DNn6N6LBXj9StdkEV04HxcW8yiIhqk1QtyorTswhSaw=";

"use client";

import { useState } from "react";
import { changeQuantity, demoCurrency, demoProducts, quantityLimit, summarizeBasket, type DemoBasket } from "@/lib/storefront-demo";

const notebook = demoProducts[0];

/** A compact, client-only teaching example using the full lesson's basket logic. */
export function OpeningStorePreview() {
  const [basket, setBasket] = useState<DemoBasket>({});
  const quantity = basket[notebook.id] ?? 0;
  const { count, total } = summarizeBasket(basket);

  return (
    <fieldset className="ej-opening-store">
      <legend className="ej-preview-legend">Try a sample storefront</legend>
      <div className="ej-opening-store-header">
        <strong>FORM &amp; FIELD</strong>
        <span>Sample shop</span>
      </div>
      <div className="ej-opening-product">
        <div className="ej-product-visual ej-product-sage" aria-hidden="true"><span /></div>
        <div><strong>{notebook.name}</strong><span>{demoCurrency(notebook.price)}</span></div>
      </div>
      <div className="ej-opening-basket">
        <div className="ej-opening-quantity">
          <button type="button" aria-label="Remove notebook from sample basket" disabled={quantity === 0} onClick={() => setBasket(current => changeQuantity(current, notebook.id, -1))}>−</button>
          <span>{quantity}</span>
          <button type="button" aria-label="Add notebook to sample basket" disabled={quantity === quantityLimit} onClick={() => setBasket(current => changeQuantity(current, notebook.id, 1))}>+</button>
        </div>
        <p className="ej-opening-subtotal" role="status" aria-live="polite">Subtotal ({count}) <strong>{demoCurrency(total)}</strong></p>
      </div>
      <p className="ej-opening-demo-note">Learning demo · No purchase or saved data.</p>
    </fieldset>
  );
}

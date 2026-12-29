"use client";

import { useState } from "react";
import { changeQuantity, demoCurrency, demoProducts, quantityLimit, summarizeBasket, type DemoBasket } from "@/lib/storefront-demo";

export function StorefrontDemo() {
  const [basket, setBasket] = useState<DemoBasket>({});
  const { count, total } = summarizeBasket(basket);
  return (
    <div className="ej-storefront" aria-label="Interactive storefront example">
      <div className="ej-storefront-masthead">
        <div><strong>FORM &amp; FIELD</strong><span>Illustrative shop · NGN</span></div>
        <div className="ej-storefront-count" aria-label="Basket item count">Bag {count}</div>
      </div>
      <div className="ej-storefront-collection">
        <strong>Everyday essentials.</strong>
        <span>Sample products and prices</span>
      </div>
      <ul className="ej-storefront-products">
        {demoProducts.map(product => {
          const quantity = basket[product.id] ?? 0;
          return (
            <li key={product.id}>
              <div className={`ej-product-visual ej-product-${product.tone}`} aria-hidden="true"><span /></div>
              <div className="ej-product-copy">
                <span>{product.category}</span>
                <strong>{product.name}</strong>
                <small>{product.description}</small>
                <strong>{demoCurrency(product.price)}</strong>
              </div>
              <div className="ej-product-controls">
                <button type="button" aria-label={`Remove ${product.name}`} disabled={quantity === 0} onClick={() => setBasket(current => changeQuantity(current, product.id, -1))}>−</button>
                <span aria-label={`${product.name} quantity`}>{quantity}</span>
                <button type="button" aria-label={`Add ${product.name}`} disabled={quantity === quantityLimit} onClick={() => setBasket(current => changeQuantity(current, product.id, 1))}>+</button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="ej-storefront-summary">
        <span role="status" aria-live="polite">Subtotal ({count}): <strong>{demoCurrency(total)}</strong></span>
        <button type="button" disabled={count === 0} onClick={() => setBasket({})}>Clear bag</button>
      </div>
      <p className="ej-demo-notice">Learning demo. Nothing is ordered, purchased or saved.</p>
    </div>
  );
}

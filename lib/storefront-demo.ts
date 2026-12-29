// Original synthetic teaching catalogue. No live inventory, orders or customer data.
export const demoProducts = [
  { id: "notebook", name: "Studio notebook", category: "Stationery", description: "A5 ruled notebook", price: 3500, tone: "sage" },
  { id: "tote", name: "Everyday canvas tote", category: "Accessories", description: "Cotton carry bag", price: 6000, tone: "sand" },
] as const;

export type ProductId = (typeof demoProducts)[number]["id"];
export type DemoBasket = Readonly<Partial<Record<ProductId, number>>>;
export const quantityLimit = 9;

export function changeQuantity(basket: DemoBasket, id: ProductId, delta: 1 | -1): DemoBasket {
  return { ...basket, [id]: Math.max(0, Math.min(quantityLimit, (basket[id] ?? 0) + delta)) };
}

export function summarizeBasket(basket: DemoBasket) {
  return demoProducts.reduce((summary, product) => {
    const quantity = basket[product.id] ?? 0;
    return { count: summary.count + quantity, total: summary.total + quantity * product.price };
  }, { count: 0, total: 0 });
}

export function demoCurrency(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

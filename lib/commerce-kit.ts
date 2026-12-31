import { businessCurrencies, type BusinessCurrency, parseBusinessMoney, parseBusinessUnits } from "./business-kit.ts";
import { validWebsiteEmail, validWebsiteImage } from "./website-kit.ts";

export const commerceVersion = 1;
export const commerceProductLimit = 8;
export const commerceImageBytes = 256 * 1024;
export const commerceProjectBytes = 3 * 1024 * 1024;
export const commerceThemes = ["mineral", "ink", "forest"] as const;
export type CommerceTheme = (typeof commerceThemes)[number];

export const commerceStoreFields = [
  { id: "name", label: "Store name", max: 80 },
  { id: "headline", label: "Store headline", max: 120 },
  { id: "introduction", label: "Store introduction", max: 480 },
  { id: "email", label: "Public contact email (optional)", max: 160 },
  { id: "fulfillment", label: "Delivery and collection information", max: 600 },
] as const;
export type CommerceStoreKey = (typeof commerceStoreFields)[number]["id"];
export const commerceItemFields = [
  { id: "sku", label: "SKU", max: 32 },
  { id: "name", label: "Product name", max: 80 },
  { id: "description", label: "Product description", max: 480 },
  { id: "price", label: "Selling price", max: 16 },
  { id: "cost", label: "Private unit cost", max: 16 },
  { id: "stock", label: "Stock quantity", max: 16 },
  { id: "alt", label: "Image description", max: 200 },
] as const;
export type CommerceItemKey = (typeof commerceItemFields)[number]["id"];
export type CommerceItem = Record<CommerceItemKey, string> & { id: string; image: string };
export type CommerceDraft = {
  version: typeof commerceVersion;
  kind: "commerce";
  currency: BusinessCurrency;
  theme: CommerceTheme;
  store: Record<CommerceStoreKey, string>;
  delivery: string;
  products: CommerceItem[];
};

export function newCommerceItem(id: string): CommerceItem {
  return { id, sku: "", name: "", description: "", price: "", cost: "", stock: "", image: "", alt: "" };
}

export function createCommerceDraft(): CommerceDraft {
  return { version: commerceVersion, kind: "commerce", currency: "NGN", theme: "mineral", store: { name: "", headline: "", introduction: "", email: "", fulfillment: "" }, delivery: "0", products: [newCommerceItem("item-1")] };
}

export function nextCommerceItemId(draft: CommerceDraft): string | undefined {
  return Array.from({ length: commerceProductLimit }, (_, index) => `item-${index + 1}`).find((id) => !draft.products.some((product) => product.id === id));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function boundedText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.length <= max && !Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code === 127 || (code < 32 && ![9, 10, 13].includes(code));
  });
}

export function validCommerceImage(value: string): boolean {
  if (!validWebsiteImage(value)) return false;
  const payload = value.split(",")[1];
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return payload.length / 4 * 3 - padding <= commerceImageBytes;
}

export function readCommerceDraft(raw: unknown): CommerceDraft | undefined {
  if (!isRecord(raw) || raw.version !== commerceVersion || raw.kind !== "commerce" ||
      !businessCurrencies.some((currency) => currency === raw.currency) || !commerceThemes.some((theme) => theme === raw.theme) ||
      !isRecord(raw.store) || !boundedText(raw.delivery, 16) || !Array.isArray(raw.products) || raw.products.length < 1 || raw.products.length > commerceProductLimit) return undefined;
  const result = createCommerceDraft();
  result.currency = raw.currency as BusinessCurrency;
  result.theme = raw.theme as CommerceTheme;
  result.delivery = raw.delivery;
  for (const field of commerceStoreFields) {
    const value = raw.store[field.id];
    if (!boundedText(value, field.max)) return undefined;
    result.store[field.id] = value;
  }
  result.products = [];
  for (const value of raw.products) {
    if (!isRecord(value) || typeof value.id !== "string" || !/^item-[1-8]$/.test(value.id) || result.products.some((item) => item.id === value.id) ||
        typeof value.image !== "string" || (value.image !== "" && !validCommerceImage(value.image))) return undefined;
    const item = newCommerceItem(value.id);
    item.image = value.image;
    for (const field of commerceItemFields) {
      const text = value[field.id];
      if (!boundedText(text, field.max)) return undefined;
      item[field.id] = text;
    }
    result.products.push(item);
  }
  return result;
}

export function commerceIssues(raw: CommerceDraft): string[] {
  const draft = readCommerceDraft(raw);
  if (!draft) return ["The project contains invalid or oversized data."];
  const issues: string[] = [];
  for (const field of commerceStoreFields) {
    if (field.id !== "email" && !draft.store[field.id].trim()) issues.push(`${field.label}: complete this field.`);
  }
  if (draft.store.email.trim() && !validWebsiteEmail(draft.store.email.trim())) issues.push("Public contact email: enter a valid email address or leave blank.");
  if (parseBusinessMoney(draft.delivery) === undefined) issues.push("Delivery estimate: enter a non-negative amount with up to two decimals.");
  const skus = new Set<string>();
  for (const [index, product] of draft.products.entries()) {
    const label = `Product ${index + 1}`;
    const sku = product.sku.trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(sku)) issues.push(`${label}: use a SKU of 1–32 letters, numbers, hyphens or underscores, starting with a letter or number.`);
    if (skus.has(sku)) issues.push(`${label}: SKU must be unique (case insensitive).`);
    skus.add(sku);
    if (!product.name.trim() || !product.description.trim()) issues.push(`${label}: enter a name and description.`);
    const price = parseBusinessMoney(product.price);
    if (price === undefined || price === 0) issues.push(`${label}: enter a positive selling price.`);
    if (parseBusinessMoney(product.cost) === undefined) issues.push(`${label}: enter a non-negative private unit cost.`);
    if (parseBusinessUnits(product.stock) === undefined) issues.push(`${label}: enter a whole stock quantity from 0 to 10,000.`);
    if (product.image && !product.alt.trim()) issues.push(`${label}: describe the product image.`);
  }
  return issues;
}

export function commerceInventory(raw: CommerceDraft) {
  const draft = readCommerceDraft(raw);
  if (!draft || commerceIssues(draft).length) return undefined;
  const products = draft.products.map((item) => {
    const price = parseBusinessMoney(item.price) ?? 0;
    const cost = parseBusinessMoney(item.cost) ?? 0;
    const stock = parseBusinessUnits(item.stock) ?? 0;
    return { ...item, sku: item.sku.trim().toUpperCase(), name: item.name.trim(), price, cost, stock, contribution: price - cost, margin: (price - cost) / price * 100, inventoryCost: cost * stock, potentialSales: price * stock };
  });
  return { currency: draft.currency, delivery: parseBusinessMoney(draft.delivery) ?? 0, products,
    units: products.reduce((n, item) => n + item.stock, 0),
    stockCost: products.reduce((n, item) => n + item.inventoryCost, 0),
    potentialSales: products.reduce((n, item) => n + item.potentialSales, 0),
    potentialContribution: products.reduce((n, item) => n + item.stock * item.contribution, 0),
  };
}

export function commerceFileName(draft: CommerceDraft): string {
  return draft.store.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/g, "") || "store";
}

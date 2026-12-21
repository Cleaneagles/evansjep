import { availablePublications } from "./intellectual-platform";
export type Edition = Readonly<{ id:string; publicationSlug:string; format:"pdf"|"epub"|"print"|"audio"; currency:"NGN"|"USD"; amountMinor:number; status:"draft"|"approved"|"retired"; fulfillment:"digital"|"physical" }>;
export const editions: readonly Edition[] = [];
export function listedEditions(slug:string) {
 if (!availablePublications().some(p=>p.slug===slug)) return [];
 return editions.filter(e=>e.publicationSlug===slug && e.status==="approved" && Number.isSafeInteger(e.amountMinor) && e.amountMinor>0 && (e.format==="print"?e.fulfillment==="physical":e.fulfillment==="digital"));
}
// Checkout remains disabled until a verified provider and server-side fulfillment exist.
export const checkoutEnabled = false;
export function formatPrice(e:Edition){return new Intl.NumberFormat("en",{style:"currency",currency:e.currency}).format(e.amountMinor/100);}

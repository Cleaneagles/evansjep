"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import { businessCurrencies, formatBusinessMoney, type BusinessCurrency } from "@/lib/business-kit";
import { type CommerceDraft, type CommerceItemKey, type CommerceStoreKey, type CommerceTheme, commerceFileName, commerceImageBytes, commerceInventory, commerceIssues, commerceItemFields, commerceProductLimit, commerceProjectBytes, commerceStoreFields, commerceThemes, createCommerceDraft, newCommerceItem, nextCommerceItemId, readCommerceDraft, validCommerceImage } from "@/lib/commerce-kit";
import { buildCommerceArchive, renderCommerceStorefront } from "@/lib/commerce-kit-archive";
import styles from "@/app/products/products.module.css";

function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function decodeImage(value: string) {
  const image = new Image();
  image.src = value;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 16_000_000) throw new Error("Image dimensions unsupported.");
}

export function CommerceLaunchBuilder() {
  const [draft, setDraft] = useState<CommerceDraft>(createCommerceDraft);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [showIssues, setShowIssues] = useState(false);
  const [phone, setPhone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [prepared, setPrepared] = useState<{ draft: CommerceDraft; url: string; name: string } | null>(null);
  // A prepared file belongs to the exact immutable draft from which it was built.
  // Any edit or import invalidates the link immediately.
  const activePackage = prepared?.draft === draft ? prepared : null;
  useEffect(() => {
    const url = activePackage?.url;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [activePackage]);
  const issues = useMemo(() => commerceIssues(draft), [draft]);
  const model = useMemo(() => commerceInventory(draft), [draft]);
  const preview = useMemo(() => model ? renderCommerceStorefront(draft, "preview") : "", [draft, model]);
  const money = (minor: number) => formatBusinessMoney(minor, draft.currency);

  function editStore(key: CommerceStoreKey, value: string) {
    setDraft((current) => ({ ...current, store: { ...current.store, [key]: value } }));
    setStatus("");
  }

  function editItem(id: string, key: CommerceItemKey | "image", value: string) {
    setDraft((current) => ({ ...current, products: current.products.map((item) => item.id === id ? { ...item, [key]: value } : item) }));
    setStatus("");
  }

  function addProduct() {
    setDraft((current) => {
      const id = nextCommerceItemId(current);
      return id ? { ...current, products: [...current.products, newCommerceItem(id)] } : current;
    });
    setStatus("");
  }

  async function attachImage(id: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus(""); setError("");
    if (file.size > commerceImageBytes || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Choose a PNG, JPEG or WebP image of 256 KiB or less."); return;
    }
    setBusy(true);
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid image."));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      if (!validCommerceImage(image)) throw new Error("Invalid image.");
      await decodeImage(image);
      editItem(id, "image", image);
      setStatus("Product image attached locally.");
    } catch { setError("The image could not be decoded. Choose a supported image with smaller dimensions."); }
    finally { setBusy(false); }
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(""); setStatus("");
    if (file.size > commerceProjectBytes) { setError("Choose a commerce project JSON no larger than 3 MiB."); return; }
    setBusy(true);
    try {
      const restored = readCommerceDraft(JSON.parse(await file.text()));
      if (!restored) throw new Error("Invalid project.");
      for (const item of restored.products) if (item.image) await decodeImage(item.image);
      setDraft(restored);
      setShowIssues(false);
      setStatus("Saved project reopened. Review prices and inventory before publishing.");
    } catch { setError("This project could not be reopened. Your current draft has not changed."); }
    finally { setBusy(false); }
  }

  function saveDraft() {
    setError(""); setStatus("");
    const validated = readCommerceDraft(draft);
    if (!validated) { setError("Reduce unsupported inputs or image sizes before saving."); return; }
    downloadFile(new Blob([JSON.stringify(validated, null, 2)], { type: "application/json" }), `${commerceFileName(validated)}-commerce-project.json`);
    setStatus("Draft prepared for download. Keep it private because it includes unit costs.");
  }

  function preparePackage() {
    setShowIssues(true); setError(""); setStatus("");
    if (!model) { setError("Complete the catalogue fields listed below, or save the unfinished project as JSON."); return; }
    try {
      const zip = buildCommerceArchive(draft);
      const url = URL.createObjectURL(new Blob([zip.buffer], { type: "application/zip" }));
      setPrepared({ draft, url, name: `${commerceFileName(draft)}-commerce-kit.zip` });
      setStatus("Commerce kit ready. Select Download commerce kit to save the ZIP.");
    } catch { setError("The package could not be created. Save your project and review your inputs."); }
  }

  function reset() {
    if (!window.confirm("Discard this unsaved commerce project? Save a draft first if you want to keep it.")) return;
    setDraft(createCommerceDraft()); setStatus("New blank catalogue opened."); setError(""); setShowIssues(false);
  }

  return (
    <div className={styles.builder}>
      <nav className={styles.steps} aria-label="Commerce kit sections">
        <a href="#commerce-store">Store details</a><a href="#commerce-products">Products</a><a href="#commerce-inventory">Private inventory</a><a href="#commerce-preview">Live storefront</a><a href="#commerce-files">Save and download</a>
      </nav>
      <section className={styles.section} id="commerce-store" aria-labelledby="commerce-store-heading">
        <div className={styles.sectionOpening}><h2 id="commerce-store-heading">Set up your store.</h2><p>Use your own business details, products and prices. Nothing is published or submitted. Save a project file before leaving.</p></div>
        <fieldset className={styles.panel}>
          <legend>Store information</legend>
          <div className={styles.fieldGrid}>
            {commerceStoreFields.map((field) => (
              <div className={styles.field} key={field.id}>
                <label htmlFor={`commerce-store-${field.id}`}>{field.label}</label>
                {field.id === "introduction" || field.id === "fulfillment" ? <textarea id={`commerce-store-${field.id}`} value={draft.store[field.id]} maxLength={field.max} rows={4} onChange={(event) => editStore(field.id, event.target.value)} /> : <input id={`commerce-store-${field.id}`} type={field.id === "email" ? "email" : "text"} maxLength={field.max} value={draft.store[field.id]} onChange={(event) => editStore(field.id, event.target.value)} />}
              </div>
            ))}
            <div className={styles.field}><label htmlFor="commerce-currency">Currency</label><select id="commerce-currency" value={draft.currency} onChange={(event) => { setDraft((current) => ({ ...current, currency: event.target.value as BusinessCurrency })); setStatus(""); }}>{businessCurrencies.map((currency) => <option key={currency}>{currency}</option>)}</select><p className={styles.hint}>Changing currency does not convert amounts.</p></div>
            <div className={styles.field}><label htmlFor="commerce-delivery-estimate">Estimated delivery per basket</label><input id="commerce-delivery-estimate" inputMode="decimal" maxLength={16} value={draft.delivery} onChange={(event) => { setDraft((current) => ({ ...current, delivery: event.target.value })); setStatus(""); }} /><p className={styles.hint}>Enter 0 for no estimated delivery charge. Confirm actual costs with the customer.</p></div>
            <div className={styles.field}><label htmlFor="commerce-theme">Storefront appearance</label><select id="commerce-theme" value={draft.theme} onChange={(event) => { setDraft((current) => ({ ...current, theme: event.target.value as CommerceTheme })); setStatus(""); }}>{commerceThemes.map((theme) => <option key={theme} value={theme}>{theme === "mineral" ? "Mineral — deep petrol" : theme === "ink" ? "Ink — editorial" : "Forest — natural"}</option>)}</select></div>
          </div>
        </fieldset>
      </section>
      <section className={styles.section} id="commerce-products" aria-labelledby="commerce-products-heading">
        <div className={styles.sectionOpening}><h2 id="commerce-products-heading">Build your catalogue.</h2><p>Add up to {commerceProductLimit} products. Use a unique SKU and actual stock. Enter numbers without currency symbols or commas; price and cost use {draft.currency}. Every field except the image and its description is required.</p></div>
        {draft.products.map((item, index) => (
          <fieldset className={styles.panel} key={item.id}>
            <legend>Product {index + 1}</legend>
            <div className={styles.fieldGrid}>
              {commerceItemFields.filter((field) => field.id !== "alt" || item.image).map((field) => (
                <div className={styles.field} key={field.id}>
                  <label htmlFor={`commerce-${item.id}-${field.id}`}>Product {index + 1} {field.label}</label>
                  {field.id === "description" ? <textarea id={`commerce-${item.id}-${field.id}`} maxLength={field.max} rows={3} value={item[field.id]} onChange={(event) => editItem(item.id, field.id, event.target.value)} /> : <input id={`commerce-${item.id}-${field.id}`} inputMode={field.id === "stock" ? "numeric" : field.id === "price" || field.id === "cost" ? "decimal" : "text"} value={item[field.id]} maxLength={field.max} onChange={(event) => editItem(item.id, field.id, event.target.value)} />}
                </div>
              ))}
              <div className={styles.field}><label htmlFor={`commerce-${item.id}-file`}>Product {index + 1} image (optional)</label><input id={`commerce-${item.id}-file`} type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(event) => void attachImage(item.id, event)} /><p className={styles.hint}>PNG, JPEG or WebP · up to 256 KiB. Attach only public-use imagery without sensitive metadata.</p>{item.image && <><p className={styles.status}>Image attached</p><button type="button" className={styles.secondary} disabled={busy} onClick={() => editItem(item.id, "image", "")}>Remove product {index + 1} image</button></>}</div>
            </div>
            {draft.products.length > 1 && <button type="button" className={styles.secondary} disabled={busy} onClick={() => { setDraft((current) => ({ ...current, products: current.products.filter((product) => product.id !== item.id) })); setStatus(""); }}>Remove product {index + 1}</button>}
          </fieldset>
        ))}
        <button type="button" className={styles.secondary} disabled={busy || draft.products.length >= commerceProductLimit} onClick={addProduct}>Add product ({draft.products.length}/{commerceProductLimit})</button>
      </section>
      <section className={styles.section} id="commerce-inventory" aria-labelledby="commerce-inventory-heading">
        <div className={styles.sectionOpening}><h2 id="commerce-inventory-heading">Know your private numbers.</h2><p>These are stock and gross contribution calculations, not a demand forecast or net profit. Costs stay out of the public storefront.</p></div>
        {model ? <div className={styles.resultPanel}>
          <dl className={styles.metrics}>
            <div><dt>Units in catalogue</dt><dd>{model.units}</dd></div><div><dt>Inventory cost</dt><dd>{money(model.stockCost)}</dd></div><div><dt>Potential sales if all units sell</dt><dd>{money(model.potentialSales)}</dd></div><div><dt>Potential gross contribution</dt><dd>{money(model.potentialContribution)}</dd></div>
          </dl>
          <div className={styles.three}>{model.products.map((item) => <article key={item.id} className={styles.scenario}><h3>{item.name}</h3><p className={styles.hint}>{item.sku}</p><dl className={styles.scenarioValues}><div><dt>Unit contribution</dt><dd>{money(item.contribution)}</dd></div><div><dt>Gross margin</dt><dd>{item.margin.toFixed(2)}%</dd></div><div><dt>Stock</dt><dd>{item.stock}</dd></div></dl></article>)}</div>
          <p className={styles.hint}>Gross measures exclude fixed costs, delivery, taxes, returns and payment charges. A negative contribution is a warning, not a viable profit estimate.</p>
        </div> : <p className={styles.panel}>Complete the store details and all product fields to see the inventory calculations.</p>}
      </section>
      <section className={styles.section} id="commerce-preview" aria-labelledby="commerce-preview-heading">
        <div className={styles.sectionOpening}><h2 id="commerce-preview-heading">Test your storefront.</h2><p>Interact with the actual catalogue and basket. Quantities are capped by your current snapshot; editing the draft resets the preview basket.</p></div>
        {preview ? <div className={styles.resultPanel}><div className={styles.fileButtons}><button type="button" className={styles.secondary} aria-pressed={!phone} onClick={() => setPhone(false)}>Full width</button><button type="button" className={styles.secondary} aria-pressed={phone} onClick={() => setPhone(true)}>Phone width</button></div><div className={styles.commercePreviewCanvas}><iframe className={phone ? styles.commercePreviewPhone : styles.commercePreviewFrame} title="Live commerce storefront" sandbox="allow-scripts" srcDoc={preview} /></div><p className={styles.hint}>This preview is isolated. The exported storefront enables order-request download but never sends an order or processes payment.</p></div> : <p className={styles.panel}>Your live storefront appears here when the catalogue is complete.</p>}
      </section>
      <section className={styles.section} id="commerce-files" aria-labelledby="commerce-files-heading">
        <div className={styles.sectionOpening}><h2 id="commerce-files-heading">Your launch files</h2><p>Export a working offline storefront, reusable project, inventory CSV, order-handling guide, launch checklist and README. Publish only index.html after review; keep the remaining files private.</p></div>
        <div className={styles.panel}>
          <div className={styles.fileButtons}><button type="button" className={activePackage ? styles.secondary : styles.primary} disabled={busy} onClick={preparePackage}>Prepare commerce kit (ZIP)</button>{activePackage && <a className={styles.primary} href={activePackage.url} download={activePackage.name}>Download commerce kit (ZIP)</a>}<button type="button" className={styles.secondary} disabled={busy} onClick={saveDraft}>Save project JSON</button><button type="button" className={styles.secondary} disabled={busy} onClick={reset}>New blank project</button></div>
          <div className={styles.field}><label htmlFor="commerce-import">Reopen commerce project JSON</label><input id="commerce-import" type="file" accept=".json,application/json" disabled={busy} onChange={(event) => void importProject(event)} /></div>
          {busy && <p role="status">Reading local file…</p>}
          {error && <p role="alert" className={styles.issues}>{error}</p>}
          {showIssues && !!issues.length && <ul className={styles.issues}>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
          {status && <p role="status" className={styles.status}>{status}</p>}
          <p className={styles.hint}>Files are created in this browser. No automatic saving, online inventory, payment processing, customer database or order submission is included. Do not enter confidential customer information.</p>
        </div>
      </section>
      <section className={styles.support} aria-labelledby="commerce-support"><h2 id="commerce-support">Ready for a more complete commerce system?</h2><p>Once you have tested demand and fulfillment, explore professional support for a connected catalogue, secure checkout and inventory workflows.</p><Link className={styles.primary} href="/services/commerce">Explore commerce services</Link><Link className={styles.textLink} href="/products/business-launch-kit">Plan the wider business</Link></section>
    </div>
  );
}

"use client";

import Link from "next/link";
import NextImage from "next/image";
import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import { type BrandDraft, type BrandIdentityKey, type BrandBriefKey, type BrandColorKey, type BrandMark, type BrandTypography, brandBriefFields, brandColorFields, brandContrastRows, brandFileName, brandFonts, brandIdentityFields, brandIssues, brandMarkNames, brandMarks, brandPalettes, brandProjectBytes, brandTypography, brandVisualReady, createBrandDraft, readBrandDraft, validBrandColor } from "@/lib/brand-kit";
import { type BrandAssetType, brandAssetNames, brandAssetSvg, brandSvgDataUri, buildBrandArchive } from "@/lib/brand-kit-assets";
import styles from "@/app/products/products.module.css";

type PreparedFile = { label: string; name: string; url: string };
type PreparedBrand = { draft: BrandDraft; files: PreparedFile[] };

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

async function renderPng(draft: BrandDraft, type: BrandAssetType, width: number, height: number): Promise<Blob> {
  const image = new Image();
  image.src = brandSvgDataUri(brandAssetSvg(draft, type));
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable.");
  context.drawImage(image, 0, 0, width, height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG export unavailable.")), "image/png"));
}

const previewTypes = ["logo-primary", "logo-reversed", "avatar", "social-card"] as const;

export function BrandIdentityBuilder() {
  const [draft, setDraft] = useState<BrandDraft>(createBrandDraft);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [showIssues, setShowIssues] = useState(false);
  const [busy, setBusy] = useState(false);
  const [prepared, setPrepared] = useState<PreparedBrand | null>(null);
  const active = prepared?.draft === draft ? prepared : null;
  useEffect(() => {
    const files = active?.files;
    return () => { for (const file of files || []) URL.revokeObjectURL(file.url); };
  }, [active]);

  const issues = useMemo(() => brandIssues(draft), [draft]);
  const contrast = useMemo(() => brandContrastRows(draft.colors), [draft.colors]);
  const previews = useMemo(() => brandVisualReady(draft) ? previewTypes.map((type) => ({ type, src: brandSvgDataUri(brandAssetSvg(draft, type)) })) : [], [draft]);

  function editIdentity(key: BrandIdentityKey, value: string) {
    setDraft((current) => ({ ...current, identity: { ...current.identity, [key]: value } })); setStatus("");
  }
  function editBrief(key: BrandBriefKey, value: string) {
    setDraft((current) => ({ ...current, brief: { ...current.brief, [key]: value } })); setStatus("");
  }
  function editColor(key: BrandColorKey, value: string) {
    setDraft((current) => ({ ...current, colors: { ...current.colors, [key]: value } })); setStatus("");
  }
  function reset() {
    if (!window.confirm("Discard this unsaved brand project? Save your project first if you need it.")) return;
    setDraft(createBrandDraft()); setPrepared(null); setError(""); setShowIssues(false); setStatus("New blank brand project opened.");
  }

  function saveDraft() {
    setError(""); setStatus("");
    const valid = readBrandDraft(draft);
    if (!valid) { setError("Remove unsupported characters before saving."); return; }
    downloadFile(new Blob([JSON.stringify(valid, null, 2)], { type: "application/json" }), `${brandFileName(valid)}-brand-project.json`);
    setStatus("Project prepared for download. Keep the positioning notes private.");
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(""); setStatus("");
    if (file.size > brandProjectBytes) { setError("Choose a brand project JSON no larger than 64 KiB."); return; }
    setBusy(true);
    try {
      const restored = readBrandDraft(JSON.parse(await file.text()));
      if (!restored) throw new Error("Invalid project.");
      setDraft(restored); setPrepared(null); setShowIssues(false); setStatus("Brand project reopened. Review your identity before exporting.");
    } catch { setError("This project could not be reopened. Your current draft has not changed."); }
    finally { setBusy(false); }
  }

  async function preparePackage() {
    setShowIssues(true); setError(""); setStatus("");
    if (issues.length) { setError("Complete the positioning and colour checks listed below, or save your unfinished project."); return; }
    setBusy(true);
    const files: PreparedFile[] = [];
    try {
      const zip = buildBrandArchive(draft);
      const slug = brandFileName(draft);
      const outputs = await Promise.allSettled([
        renderPng(draft, "logo-primary", 2400, 600),
        renderPng(draft, "avatar", 1024, 1024),
      ]);
      files.push({ label: "Download brand kit (ZIP)", name: `${slug}-brand-kit.zip`, url: URL.createObjectURL(new Blob([zip.buffer], { type: "application/zip" })) });
      for (const [index, output] of outputs.entries()) {
        if (output.status === "fulfilled") files.push({ label: index === 0 ? "Download primary logo (PNG)" : "Download avatar (PNG)", name: `${slug}-${index === 0 ? "logo" : "avatar"}.png`, url: URL.createObjectURL(output.value) });
      }
      setPrepared({ draft, files });
      setStatus(files.length === 3 ? "Brand kit and two PNGs are ready. Select the files to download." : "Brand kit ready. One or more PNGs could not be prepared in this browser; editable SVGs are inside the ZIP.");
    } catch {
      for (const file of files) URL.revokeObjectURL(file.url);
      setError("The kit could not be prepared. Save your project and review the inputs.");
    } finally { setBusy(false); }
  }

  return (
    <div className={styles.builder}>
      <nav className={styles.steps} aria-label="Brand kit sections"><a href="#brand-identity">Identity</a><a href="#brand-brief">Positioning</a><a href="#brand-palette">Visual system</a><a href="#brand-preview">Live artwork</a><a href="#brand-files">Save and download</a></nav>
      <section id="brand-identity" className={styles.section} aria-labelledby="brand-identity-heading">
        <div className={styles.sectionOpening}><h2 id="brand-identity-heading">Name the identity.</h2><p>Begin with your actual name and initials, not a fictional example. These are public asset inputs; enter only information you intend to share.</p></div>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Brand identity</legend>
          <div className={styles.fieldGrid}>{brandIdentityFields.map((field) => <div className={styles.field} key={field.id}><label htmlFor={`brand-${field.id}`}>{field.label}</label><input id={`brand-${field.id}`} value={draft.identity[field.id]} maxLength={field.max} onChange={(event) => editIdentity(field.id, event.target.value)} />{field.id === "initials" && <p className={styles.hint}>Use one to three letters A–Z or digits.</p>}</div>)}</div>
        </fieldset>
      </section>
      <section id="brand-brief" className={styles.section} aria-labelledby="brand-brief-heading">
        <div className={styles.sectionOpening}><h2 id="brand-brief-heading">Define what the brand stands for.</h2><p>Your visual decisions should arise from the audience, promise and position you choose. This working brief is private unless you decide to share it.</p></div>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Working positioning brief</legend>
          <div className={styles.fieldGrid}>{brandBriefFields.map((field) => <div className={styles.field} key={field.id}><label htmlFor={`brand-brief-${field.id}`}>{field.label}</label><textarea id={`brand-brief-${field.id}`} maxLength={field.max} rows={3} value={draft.brief[field.id]} onChange={(event) => editBrief(field.id, event.target.value)} /></div>)}</div>
        </fieldset>
      </section>
      <section id="brand-palette" className={styles.section} aria-labelledby="brand-palette-heading">
        <div className={styles.sectionOpening}><h2 id="brand-palette-heading">Build your visual system.</h2><p>Choose a starter mark, installed-font family and palette. Change each colour using the picker or hex value. The toolkit measures contrast rather than assuming every colour combination is readable.</p></div>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Artwork and typography</legend>
          <div className={styles.fieldGrid}>
            <div className={styles.field}><label htmlFor="brand-mark">Mark direction</label><select id="brand-mark" value={draft.mark} onChange={(event) => { setDraft((current) => ({ ...current, mark: event.target.value as BrandMark })); setStatus(""); }}>{brandMarks.map((mark) => <option key={mark} value={mark}>{brandMarkNames[mark]}</option>)}</select></div>
            <div className={styles.field}><label htmlFor="brand-type">Typography direction</label><select id="brand-type" value={draft.typography} onChange={(event) => { setDraft((current) => ({ ...current, typography: event.target.value as BrandTypography })); setStatus(""); }}>{brandTypography.map((type) => <option key={type} value={type}>{brandFonts[type].label}</option>)}</select></div>
          </div>
          <div className={styles.fileButtons}>{brandPalettes.map((palette) => <button key={palette.label} type="button" className={styles.secondary} onClick={() => { setDraft((current) => ({ ...current, colors: { ...palette.colors } })); setStatus(""); }}>Use {palette.label} palette</button>)}</div>
          <div className={styles.fieldGrid}>
            {brandColorFields.map((field) => <div className={styles.field} key={field.id}><label htmlFor={`brand-color-${field.id}`}>{field.label}</label><div className={styles.brandColorField}><input id={`brand-color-${field.id}`} value={draft.colors[field.id]} maxLength={7} aria-invalid={!validBrandColor(draft.colors[field.id])} onChange={(event) => editColor(field.id, event.target.value)} /><input type="color" aria-label={`Pick ${field.label.toLowerCase()}`} value={validBrandColor(draft.colors[field.id]) ? draft.colors[field.id] : "#000000"} onChange={(event) => editColor(field.id, event.target.value.toUpperCase())} /></div></div>)}
          </div>
        </fieldset>
        <div className={styles.resultPanel}>
          <h3>Colour contrast</h3>
          {contrast ? <div className={styles.brandContrastGrid}>{contrast.map((row) => <article className={styles.scenario} key={row.label}><h4>{row.label}</h4><div className={styles.brandTypeSample} style={{ color: row.foreground, backgroundColor: row.background }}>Aa — brand text</div><p className={row.normalText ? styles.status : styles.issues}>{row.ratio.toFixed(2)}:1 · {row.normalText ? "Pass for normal text" : row.largeText ? "Large text only" : "Fails normal and large text"}</p></article>)}</div> : <p>Enter valid six-digit hex values to calculate contrast.</p>}
          <p className={styles.hint}>The essential body, primary and reversed text pairs must reach 4.5:1 before export. Large text requires 3:1. An accent below these thresholds may still be used decoratively; these tests are not complete accessibility certification.</p>
        </div>
      </section>
      <section id="brand-preview" className={styles.section} aria-labelledby="brand-preview-heading">
        <div className={styles.sectionOpening}><h2 id="brand-preview-heading">See the actual artwork.</h2><p>The preview renders the same editable vector assets you can take with you. The export also includes monochrome, standalone mark and favicon files.</p></div>
        {previews.length ? <div className={styles.brandPreviewGrid}>{previews.map(({ type, src }) => <figure className={styles.brandArtwork} key={type}><NextImage unoptimized src={src} width={type === "avatar" ? 1024 : 1200} height={type === "avatar" ? 1024 : type === "social-card" ? 630 : 300} alt={`${draft.identity.name} — ${brandAssetNames[type]}`} /><figcaption>{brandAssetNames[type]}</figcaption></figure>)}</div> : <p className={styles.panel}>Enter your brand name, valid initials and colour values to generate the artwork.</p>}
        {contrast && <div className={styles.brandSpecimen} style={{ backgroundColor: draft.colors.surface, color: draft.colors.ink }}><p>Typography specimen</p><h3 style={{ fontFamily: brandFonts[draft.typography].heading, color: draft.colors.primary }}>{draft.identity.name.trim() || "Your brand name"}</h3><p style={{ fontFamily: brandFonts[draft.typography].body }}>{draft.identity.tagline.trim() || "Make your message clear and consistent."}</p></div>}
      </section>
      <section id="brand-files" className={styles.section} aria-labelledby="brand-files-heading">
        <div className={styles.sectionOpening}><h2 id="brand-files-heading">Take your brand assets with you.</h2><p>Prepare a ZIP with seven editable SVGs, responsive guidelines, colour and typography tokens, contrast CSV, project JSON and README. Download the high-resolution logo and profile avatar PNGs independently.</p></div>
        <div className={styles.panel}>
          <div className={styles.fileButtons}><button type="button" className={active ? styles.secondary : styles.primary} disabled={busy} onClick={() => void preparePackage()}>Prepare brand kit (ZIP)</button><button type="button" className={styles.secondary} disabled={busy} onClick={saveDraft}>Save project JSON</button><button type="button" className={styles.secondary} disabled={busy} onClick={reset}>New blank project</button></div>
          {active && <div className={styles.fileButtons}>{active.files.map((file) => <a className={styles.primary} key={file.name} href={file.url} download={file.name}>{file.label}</a>)}</div>}
          <div className={styles.field}><label htmlFor="brand-import">Reopen brand project JSON</label><input id="brand-import" type="file" accept=".json,application/json" disabled={busy} onChange={(event) => void importProject(event)} /></div>
          {busy && <p role="status">Preparing local files…</p>}
          {error && <p role="alert" className={styles.issues}>{error}</p>}
          {showIssues && !!issues.length && <ul className={styles.issues}>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
          {status && <p role="status" className={styles.status}>{status}</p>}
          <p className={styles.hint}>Everything is generated in this browser. The starter geometries are shared by other users; no exclusivity, trademark clearance or registration is promised. Font rendering may differ by device. Keep private positioning notes out of public distribution.</p>
        </div>
      </section>
      <section className={styles.support} aria-labelledby="brand-support-heading"><h2 id="brand-support-heading">Put the identity to work.</h2><p>Use this foundation with your business plan, independent website or product catalogue. A unique professional identity and verified name rights may require specialist design and legal review.</p><Link className={styles.primary} href="/templates">Create a website with your identity</Link><Link className={styles.textLink} href="/products/business-launch-kit">Plan the business</Link><Link className={styles.textLink} href="/products/commerce-launch-kit">Build a product catalogue</Link></section>
    </div>
  );
}

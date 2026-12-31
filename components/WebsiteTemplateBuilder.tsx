"use client";

import Link from "next/link";
import { type ChangeEvent, useState } from "react";
import {
  createWebsiteDraft, readWebsiteDraft, renderWebsite, validWebsiteImage,
  websiteDraftIssues, websiteFileName, websiteLimits, websiteThemes,
  type WebsiteTemplate, type WebsiteTheme,
} from "@/lib/website-kit";
import { buildWebsiteArchive } from "@/lib/website-kit-archive";
import styles from "@/app/templates/templates.module.css";

const slots = ["first", "second", "third"] as const;

async function decodesImage(source: string) {
  const image = new Image();
  image.src = source;
  try { await image.decode(); return image.naturalWidth > 0 && image.naturalHeight > 0; } catch { return false; }
}

type TextKey = "name" | "headline" | "introduction" | "about" | "email" | "imageAlt";

export function WebsiteTemplateBuilder({ template }: { template: WebsiteTemplate }) {
  const [draft, setDraft] = useState(() => createWebsiteDraft(template));
  const [phone, setPhone] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [exportError, setExportError] = useState("");
  const issues = websiteDraftIssues(draft);

  function edit<K extends TextKey>(key: K, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setStatus("");
  }

  function editItem(index: number, field: "title" | "description", value: string) {
    setDraft((current) => ({
      ...current, items: current.items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
    }));
    setStatus("");
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus(""); setError("");
    if (file.size > websiteLimits.projectBytes) { setError("The project file is too large. Choose a project JSON under 3 MB."); return; }
    try {
      const restored = readWebsiteDraft(JSON.parse(await file.text()), template);
      if (!restored) { setError("This project is invalid or belongs to a different template. Open the matching template and try again."); return; }
      if (restored.image && !(await decodesImage(restored.image))) { setError("The embedded image could not be decoded."); return; }
      setDraft(restored);
      setStatus("Project restored on this device.");
    } catch { setError("The project could not be read. Choose a valid project.json file."); }
  }

  function loadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus(""); setError("");
    if (file.size > websiteLimits.imageBytes || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Choose a PNG, JPEG or WebP image no larger than 2 MB."); return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const image = reader.result;
      if (typeof image !== "string" || !validWebsiteImage(image) || !(await decodesImage(image))) {
        setError("This image could not be used. Choose another image."); return;
      }
      setDraft((current) => ({ ...current, image, imageAlt: "" }));
      setStatus("Image added locally. Describe it before exporting.");
    };
    reader.onerror = () => setError("This image could not be read.");
    reader.readAsDataURL(file);
  }

  function download() {
    setStatus(""); setExportError("");
    try {
      const bytes = buildWebsiteArchive(template, draft);
      const url = URL.createObjectURL(new Blob([bytes.buffer], { type: "application/zip" }));
      const anchor = document.createElement("a");
      anchor.href = url; anchor.download = `${websiteFileName(draft)}-website.zip`;
      document.body.append(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStatus("Website package prepared for download. Extract the ZIP and open index.html.");
    } catch { setExportError("The website could not be exported. Review the required fields and try again."); }
  }

  function reset() {
    if (!window.confirm("Discard your unsaved edits and restore the starter content?")) return;
    setDraft(createWebsiteDraft(template)); setStatus("Starter restored."); setError(""); setExportError("");
  }

  return (
    <section className={styles.builder} aria-labelledby="builder-title">
      <div className={styles.builderIntro}>
        <h2 id="builder-title">Make it yours.</h2>
        <p>Your edits and image stay in this page's memory. Export the package before leaving; reopen its project.json here to continue. Only use text, images and contact details you are authorized to publish.</p>
        <a href="#website-preview">Go to live preview</a>
      </div>
      <div className={styles.workspace}>
        <section className={styles.editor} id="website-editor" aria-label="Website customization">
          <fieldset className={styles.fieldset}>
            <legend>Brand and introduction</legend>
            <div className={styles.field}>
              <label htmlFor="website-name">Website name</label>
              <input id="website-name" value={draft.name} maxLength={websiteLimits.name} onChange={(e) => edit("name", e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="website-theme">Colour palette</label>
              <select id="website-theme" value={draft.theme} onChange={(e) => {
                const theme = e.target.value as WebsiteTheme;
                if (Object.hasOwn(websiteThemes, theme)) setDraft((current) => ({ ...current, theme }));
              }}>
                {Object.entries(websiteThemes).map(([id, theme]) => <option key={id} value={id}>{theme.label}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="website-headline">Headline</label>
              <textarea id="website-headline" rows={2} value={draft.headline} maxLength={websiteLimits.headline} onChange={(e) => edit("headline", e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="website-introduction">Introduction</label>
              <textarea id="website-introduction" rows={4} value={draft.introduction} maxLength={websiteLimits.introduction} onChange={(e) => edit("introduction", e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="website-image">Hero image (optional)</label>
              <input id="website-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={loadImage} aria-describedby="image-help" />
            </div>
            <p id="image-help" className={styles.note}>PNG, JPEG or WebP, up to 2 MB. It will be included in the downloaded website. Remove sensitive image metadata before selecting a file.</p>
            {draft.image && <>
              <div className={styles.field}>
                <label htmlFor="website-image-description">Image description</label>
                <input id="website-image-description" value={draft.imageAlt} maxLength={websiteLimits.imageAlt} onChange={(e) => edit("imageAlt", e.target.value)} />
              </div>
              <button className={styles.secondary} type="button" onClick={() => setDraft((current) => ({ ...current, image: "", imageAlt: "" }))}>Remove image</button>
            </>}
          </fieldset>
          <fieldset className={styles.fieldset}>
            <legend>{template.cardHeading}</legend>
            {slots.map((slot, index) => (
              <div key={slot} className={styles.item}>
                <div className={styles.field}>
                  <label htmlFor={`website-${slot}-title`}>{template.cardLabel} {index + 1} title</label>
                  <input id={`website-${slot}-title`} value={draft.items[index].title} maxLength={websiteLimits.title} onChange={(e) => editItem(index, "title", e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label htmlFor={`website-${slot}-description`}>{template.cardLabel} {index + 1} description</label>
                  <textarea id={`website-${slot}-description`} rows={3} value={draft.items[index].description} maxLength={websiteLimits.description} onChange={(e) => editItem(index, "description", e.target.value)} />
                </div>
              </div>
            ))}
          </fieldset>
          <fieldset className={styles.fieldset}>
            <legend>About and correspondence</legend>
            <div className={styles.field}>
              <label htmlFor="website-about">About</label>
              <textarea id="website-about" rows={6} value={draft.about} maxLength={websiteLimits.about} onChange={(e) => edit("about", e.target.value)} />
            </div>
            <div className={styles.field}>
              <label htmlFor="website-email">Public email (optional)</label>
              <input id="website-email" type="email" value={draft.email} maxLength={websiteLimits.email} onChange={(e) => edit("email", e.target.value)} />
            </div>
            <p className={styles.note}>The exported website uses an ordinary email link. It does not collect visitor data or submit messages.</p>
          </fieldset>
          <div className={styles.fileActions}>
            <div className={styles.field}>
              <label htmlFor="website-project-file">Reopen saved project</label>
              <input id="website-project-file" type="file" accept=".json,application/json" onChange={importProject} />
            </div>
            <button type="button" className={styles.secondary} onClick={reset}>Restore starter</button>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <a className={styles.textLink} href="#website-preview">Preview and download</a>
          </div>
        </section>
        <section className={styles.preview} id="website-preview" aria-labelledby="preview-title">
          <header className={styles.previewHeader}>
            <div>
              <h2 id="preview-title">Live preview</h2>
              <p>Responsive layout · your content</p>
            </div>
            <fieldset className={styles.switcher}>
              <legend>Preview width</legend>
              <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>Available width</button>
              <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
            </fieldset>
          </header>
          <div className={styles.previewCanvas}>
            <iframe className={phone ? styles.phoneFrame : styles.frame} srcDoc={renderWebsite(template, draft)} title="Live website preview" sandbox="" />
          </div>
          <p className={styles.note}>Navigation within the preview works. Email is displayed but not activated until you open the downloaded website.</p>
          <div className={styles.export}>
            <h3>Download your website</h3>
            <p>ZIP contains index.html, editable project.json, your website brief and launch instructions. No hosting, account or payment needed to open it.</p>
            {issues.length > 0 && <ul className={styles.issues} aria-label="Complete before export">{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
            <button type="button" disabled={issues.length > 0} className={styles.primary} onClick={download}>Download website package (.zip)</button>
            <p className={styles.note}>Replace generic starter copy and confirm the rights to your content before publishing.</p>
            <p className={styles.status} role="status">{status}</p>
            {exportError && <p className={styles.error} role="alert">{exportError}</p>}
            <a href="#website-editor" className={styles.textLink}>Continue editing</a>
            <Link href="/services/websites" className={styles.textLink}>Request professional customization</Link>
          </div>
        </section>
      </div>
      <noscript><p>Customization and package generation require JavaScript. You can still explore the template details and launch guide.</p></noscript>
    </section>
  );
}

"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useState } from "react";
import { buildLaunchEnquiry, decodeLaunchDraft, encodeLaunchDraft, findLaunchPackage, type LaunchDraft, launchDossier, launchPackages, launchStages, newLaunchDraft, readinessItems, readinessOptions, timingOptions } from "@/lib/launch-packages";
import { publicContact } from "@/lib/public-contact";
import { buildTextArchive } from "@/lib/zip-archive";
import styles from "@/app/products/products.module.css";

type Prepared = { draft: LaunchDraft; url: string; message: string; emailHref: string };
type TextField = "project" | "outcome" | "context" | "budget" | "timing";

export function LaunchPackageBuilder() {
  const [draft, setDraft] = useState<LaunchDraft>(newLaunchDraft);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const active = prepared?.draft === draft ? prepared : null;
  const selected = findLaunchPackage(draft.packageId);
  useEffect(() => {
    const url = active?.url;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [active]);

  function edit(update: (current: LaunchDraft) => LaunchDraft) {
    setDraft(update); setPrepared(null); setErrors([]); setStatus("");
  }
  function field(key: TextField, value: string) { edit(current => ({ ...current, [key]: value, acknowledged: false })); }
  function prepare() {
    setErrors([]); setStatus(""); setPrepared(null);
    const result = buildLaunchEnquiry(draft);
    if (!result.ok) { setErrors(result.errors); return; }
    try {
      const archive = buildTextArchive(launchDossier(draft));
      const url = URL.createObjectURL(new Blob([archive.buffer], { type: "application/zip" }));
      setPrepared({ draft, url, message: result.message, emailHref: result.emailHref });
      setStatus("Enquiry and dossier prepared. Review the message before choosing whether to send it.");
    } catch { setErrors(["The dossier could not be prepared. Review the inputs and try again."]); }
  }
  function save() {
    setErrors([]); setStatus("");
    try {
      const url = URL.createObjectURL(new Blob([encodeLaunchDraft(draft)], { type: "application/json" }));
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "launch-project.json";
      document.body.append(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStatus("Project prepared for download. Keep the file private.");
    } catch { setErrors(["Check the draft before saving."]); }
  }
  async function reopen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    setErrors([]); setStatus(""); setBusy(true);
    try {
      if (file.size > 12_000) throw new Error("File too large.");
      const restored = decodeLaunchDraft(await file.text());
      if (!restored) throw new Error("Invalid file.");
      setDraft({ ...restored, acknowledged: false }); setPrepared(null);
      setStatus("Project reopened. Review its scope and confirm the enquiry again.");
    } catch { setErrors(["This project could not be reopened. Your current draft has not changed."]); }
    finally { setBusy(false); }
  }
  async function copy() {
    if (!active) return;
    try { await navigator.clipboard.writeText(active.message); setStatus("Enquiry copied. You can paste it into your email application."); }
    catch { setStatus("Clipboard unavailable. Select the reviewed message and copy it manually."); }
  }

  return (
    <div className={styles.builder}>
      <section className={styles.section} id="package-selection" aria-labelledby="package-selection-heading">
        <h2 id="package-selection-heading">Choose the scope that fits.</h2>
        <p>These are proposed service packages, not products for immediate purchase. A quotation and availability must be confirmed in writing.</p>
        <fieldset className={styles.packageChoice} disabled={busy}>
          <legend>Launch package</legend>
          <div className={styles.packageGrid}>
            {launchPackages.map(item => <div key={item.id} className={styles.packageCard} data-selected={draft.packageId === item.id}>
              <label className={styles.packageLabel}>
                <input type="radio" name="launch-package" value={item.id} checked={draft.packageId === item.id} onChange={() => edit(current => ({ ...current, packageId: item.id, acknowledged: false }))} />
                <span>{item.name}</span>
              </label>
              <p className={styles.hint}>{item.audience}</p>
              <p>{item.outcome}</p>
              <ul>{item.deliverables.map(deliverable => <li key={deliverable.title}>{deliverable.title}</li>)}</ul>
              <p className={styles.hint}>Tailored quotation after scope review</p>
            </div>)}
          </div>
        </fieldset>
        {selected && <div className={styles.panel}>
          <h3>{selected.name}: proposed deliverables</h3>
          <div className={styles.packageEvidence}>
            {selected.deliverables.map(deliverable => <article key={deliverable.title}>
              <h4>{deliverable.title}</h4><p>{deliverable.evidence}</p>
              <Link className={styles.textLink} href={deliverable.href}>Prepare with {deliverable.resource}</Link>
            </article>)}
          </div>
          <h4>Outside the proposed scope</h4><p>{selected.exclusions}</p>
        </div>}
        <a className={styles.primary} href="#package-enquiry">Prepare a quotation enquiry</a>
      </section>
      <section id="package-enquiry" className={styles.section} aria-labelledby="package-enquiry-heading">
        <h2 id="package-enquiry-heading">Tell us what you want to achieve.</h2>
        <p>Prepare a non-confidential brief. No account or website form is required; nothing is sent automatically.</p>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Project details</legend>
          <div className={styles.fieldGrid}>
            <div className={styles.field}><label htmlFor="launch-project">Project name (required)</label><input id="launch-project" maxLength={80} value={draft.project} onChange={e => field("project", e.target.value)} /></div>
            <div className={styles.field}><label htmlFor="launch-timing">Requested timing</label><select id="launch-timing" value={draft.timing} onChange={e => field("timing", e.target.value)}>{timingOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></div>
          </div>
          <div className={styles.field}><label htmlFor="launch-goal">Intended outcome (required)</label><textarea id="launch-goal" rows={4} maxLength={320} value={draft.outcome} onChange={e => field("outcome", e.target.value)} /></div>
          <div className={styles.field}><label htmlFor="launch-context">Existing situation (optional)</label><textarea id="launch-context" rows={3} maxLength={240} value={draft.context} onChange={e => field("context", e.target.value)} /></div>
          <div className={styles.field}><label htmlFor="launch-budget">Indicative budget and currency (optional)</label><input id="launch-budget" maxLength={80} value={draft.budget} placeholder="e.g. request a quotation" onChange={e => field("budget", e.target.value)} /><p className={styles.hint}>Your own budget indication, not an Evans Jep price or agreed fee.</p></div>
        </fieldset>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Readiness</legend>
          <p>Report your current position. You can enquire even if you need help with every item.</p>
          <div className={styles.fieldGrid}>
            {readinessItems.map(item => <div className={styles.field} key={item.id}>
              <label htmlFor={`launch-ready-${item.id}`}>{item.label}</label>
              <select id={`launch-ready-${item.id}`} value={draft.readiness[item.id]} onChange={e => { const value = e.target.value; edit(current => ({ ...current, readiness: { ...current.readiness, [item.id]: value }, acknowledged: false })); }}>
                {readinessOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </div>)}
          </div>
          <label className={styles.checkItem}><input type="checkbox" checked={draft.acknowledged} onChange={e => { const checked = e.target.checked; edit(current => ({ ...current, acknowledged: checked })); }} /><span>I confirm this is a non-confidential enquiry only, not an order, agreement, payment or authorization to start work.</span></label>
        </fieldset>
      </section>
      <section className={styles.section} aria-labelledby="launch-process-heading">
        <h2 id="launch-process-heading">From enquiry to handover.</h2>
        <p>Each stage depends on the preceding discussion and a reviewed agreement. No delivery schedule is guaranteed.</p>
        <ol className={styles.packageProcess}>{launchStages.map(stage => <li key={stage.stage}><h3>{stage.stage}</h3><p>{stage.result}</p><p className={styles.hint}>Responsibility: {stage.owner}</p></li>)}</ol>
      </section>
      <section className={styles.section} id="package-files" aria-labelledby="package-files-heading">
        <h2 id="package-files-heading">Review and keep your project brief.</h2>
        <div className={styles.panel}>
          <div className={styles.fileButtons}>
            <button className={styles.primary} type="button" disabled={busy} onClick={prepare}>Prepare enquiry and dossier</button>
            <button className={styles.secondary} type="button" disabled={busy} onClick={save}>Save project JSON</button>
          </div>
          <div className={styles.field}><label htmlFor="launch-import">Reopen launch project JSON</label><input id="launch-import" type="file" accept=".json,application/json" disabled={busy} onChange={reopen} /></div>
          {errors.length > 0 && <div role="alert" className={styles.warning}><ul className={styles.issues}>{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
          <p role="status" className={styles.status}>{status}</p>
          {active && !busy && <div className={styles.resultPanel}>
            <div className={styles.field}><label htmlFor="launch-reviewed">Reviewed enquiry message</label><textarea id="launch-reviewed" readOnly rows={12} value={active.message} /></div>
            <p>Choose whether to send the reviewed enquiry to <strong>{publicContact.email}</strong>. Your email application opens a draft; you remain responsible for sending it.</p>
            <div className={styles.fileButtons}>
              <a className={styles.primary} href={active.emailHref}>Open email draft</a>
              <button className={styles.secondary} type="button" onClick={copy}>Copy enquiry</button>
              <a className={styles.secondary} href={active.url} download={`${draft.packageId}-launch-dossier.zip`}>Download launch dossier (ZIP)</a>
            </div>
            <p className={styles.hint}>Six files: enquiry, deliverables and acceptance matrix, delivery roadmap, readiness record, project JSON and guide. Only the message is included in the email draft; no attachment is sent.</p>
          </div>}
          <p className={styles.hint}>Drafts stay in memory. Changes invalidate prepared files and messages until you prepare them again. Keep downloaded files private. No fee, booking or payment is created here.</p>
        </div>
      </section>
    </div>
  );
}

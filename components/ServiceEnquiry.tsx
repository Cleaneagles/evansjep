"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ContactForm } from "@/components/ContactForm";
import { publicContact } from "@/lib/public-contact";
import { audienceOptions, budgetOptions, buildQuickServiceBrief, buildServiceBrief, draftLimits, emptyServiceDraft, onboardingChecklist, requestOptions, stageOptions, timelineOptions, type ProfessionalService, type ServiceDraft } from "@/lib/professional-services";
import styles from "@/app/studio/studio.module.css";
import serviceStyles from "@/app/services/services.module.css";

type Choice = { id: string; label: string };

function SelectField({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: readonly Choice[]; onChange: (value: string) => void }) {
  return (
    <div className={serviceStyles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} required onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose an option</option>
        {options.map((option) => <option value={option.id} key={option.id}>{option.label}</option>)}
      </select>
    </div>
  );
}

export function ServiceEnquiry({ service, correspondenceAvailable }: { service: ProfessionalService; correspondenceAvailable: boolean }) {
  const [detailed, setDetailed] = useState(false);
  const [draft, setDraft] = useState<ServiceDraft>(emptyServiceDraft);
  const [review, setReview] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (review) reviewHeading.current?.focus();
  }, [review]);
  useEffect(() => {
    if (errors.length) errorSummary.current?.focus();
  }, [errors]);

  function edit<K extends keyof ServiceDraft>(key: K, value: ServiceDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setStatus("");
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = detailed ? buildServiceBrief(service.id, draft) : buildQuickServiceBrief(service.id, draft);
    if (result.ok) {
      setErrors([]);
      setReview(result.message);
      setStatus("");
    } else {
      setErrors(result.errors);
    }
  }

  function download(brief: string, suffix: string) {
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `evans-jep-${service.id}-${suffix}.txt`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
    setStatus("Document prepared for download. No request was submitted.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(review);
      setStatus("Prepared enquiry copied. No request was submitted.");
    } catch {
      setStatus("Clipboard unavailable. Select the text below or download the document.");
    }
  }

  const scopeAndContext = (
    <div className={serviceStyles.additionalFields}>
      <fieldset className={serviceStyles.scopes}>
        <legend>What scope should be considered?</legend>
        <p>{detailed ? "Select at least one. Final scope is subject to review." : "Optional. Leave scope for discussion if you are unsure."}</p>
        {service.scope.map((option) => <label key={option.id} className={serviceStyles.option}><input type="checkbox" checked={draft.scope.includes(option.id)} onChange={(event) => edit("scope", event.target.checked ? [...draft.scope, option.id] : draft.scope.filter((id) => id !== option.id))} />{option.label}</label>)}
      </fieldset>
      <div className={serviceStyles.field}>
        <label htmlFor="service-context">Additional context (optional)</label>
        <p id="service-context-hint">{service.contextPrompt}</p>
        <textarea id="service-context" aria-describedby="service-context-hint" value={draft.context} rows={4} maxLength={draftLimits.context} onChange={(event) => edit("context", event.target.value)} />
      </div>
    </div>
  );

  return (
    <section id="project-enquiry" className={styles.section} aria-labelledby="enquiry-title">
      <h2 id="enquiry-title">Prepare your project enquiry.</h2>
      <p>Describe your requirements for initial review. The draft is generated on your device, not saved or sent automatically. Avoid confidential information, account credentials and personal records. Download the draft before leaving this page.</p>
      {!review ? (
        <form className={serviceStyles.form} noValidate onSubmit={prepare}>
          <div className={serviceStyles.mode}>
            <div>
              <h3>{detailed ? "Detailed brief" : "Quick brief"}</h3>
              <p>{detailed ? "Define the audience, request, stage and scope for a more complete discussion." : "Start with your intended outcome, timeframe and budget status. More detail is optional."}</p>
            </div>
            <button type="button" className={styles.secondary} onClick={() => { setDetailed(!detailed); setErrors([]); setStatus(""); }}>{detailed ? "Use quick brief" : "Use detailed brief"}</button>
          </div>
          {detailed && <div className={serviceStyles.fields}>
            <SelectField id="service-request" label="What would you like?" value={draft.request} options={requestOptions} onChange={(value) => edit("request", value)} />
            <SelectField id="service-audience" label="Organization or audience type" value={draft.audience} options={audienceOptions} onChange={(value) => edit("audience", value)} />
            <SelectField id="service-stage" label="Current project stage" value={draft.stage} options={stageOptions} onChange={(value) => edit("stage", value)} />
            <div className={serviceStyles.field}>
              <label htmlFor="service-project">Project title</label>
              <input id="service-project" value={draft.project} maxLength={draftLimits.project} required onChange={(event) => edit("project", event.target.value)} placeholder="A short, non-confidential title" />
            </div>
          </div>}
          <div className={serviceStyles.field}>
            <label htmlFor="service-outcome-text">What should the project achieve?</label>
            <p id="service-outcome-hint">Describe the intended outcome and who it should serve. At least 20 characters.</p>
            <textarea id="service-outcome-text" aria-describedby="service-outcome-hint" value={draft.outcome} rows={4} maxLength={draftLimits.outcome} required onChange={(event) => edit("outcome", event.target.value)} />
          </div>
          <div className={serviceStyles.fields}>
            <SelectField id="service-timeline" label="Preferred timeframe" value={draft.timeline} options={timelineOptions} onChange={(value) => edit("timeline", value)} />
            <SelectField id="service-budget" label="Budget status" value={draft.budget} options={budgetOptions} onChange={(value) => { setDraft((current) => ({ ...current, budget: value, budgetRange: value === "range" ? current.budgetRange : "" })); setStatus(""); }} />
            {draft.budget === "range" && <div className={serviceStyles.field}>
              <label htmlFor="service-budget-range">Indicative budget and currency</label>
              <p id="service-budget-hint">Your estimate only; not a price offered or accepted by Evans Jep.</p>
              <input id="service-budget-range" aria-describedby="service-budget-hint" required maxLength={draftLimits.budgetRange} value={draft.budgetRange} onChange={(event) => edit("budgetRange", event.target.value)} placeholder="Currency and approximate range" />
            </div>}
          </div>
          {detailed ? scopeAndContext : (
            <details className={serviceStyles.optionalDetails}>
              <summary>Include scope or context (optional)</summary>
              {scopeAndContext}
            </details>
          )}
          <label className={serviceStyles.option}><input type="checkbox" required checked={draft.acknowledged} onChange={(event) => edit("acknowledged", event.target.checked)} />I confirm that this draft is non-confidential and understand that it does not book, authorize or commit either party to work.</label>
          {errors.length > 0 && <div tabIndex={-1} ref={errorSummary} className={serviceStyles.errors} role="alert"><h3>Review the following before continuing.</h3><ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul></div>}
          <button type="submit" className={styles.primary}>Review enquiry draft</button>
        </form>
      ) : (
        <div className={serviceStyles.review}>
          <h3 ref={reviewHeading} tabIndex={-1}>Your prepared enquiry</h3>
          <p>Check your requirements and make any changes before sharing. This is a request for human assessment, not a quotation or confirmed project.</p>
          <pre className={serviceStyles.brief}>{review}</pre>
          <div className={styles.controls}>
            <button type="button" className={styles.secondary} onClick={() => { setReview(""); setStatus(""); }}>Edit requirements</button>
            <button type="button" className={styles.primary} onClick={() => download(review, "enquiry")}>Download enquiry</button>
            <button type="button" className={styles.secondary} onClick={copy}>Copy enquiry</button>
            <button type="button" className={styles.secondary} onClick={() => download(onboardingChecklist(service, review), "project-readiness")}>Download project readiness checklist</button>
          </div>
          <section className={serviceStyles.correspondence} aria-labelledby="correspondence-title">
            <h3 id="correspondence-title">Send for review</h3>
            {correspondenceAvailable ? (
              <>
                <p>Enter your email and review the message below. Only selecting Send message submits it through the site’s existing correspondence channel. No response time or acceptance is guaranteed.</p>
                <ContactForm initialMessage={review} />
              </>
            ) : (
              <>
                <p>The website contact form is currently unavailable. Your draft has not been submitted.</p>
                <p>Copy or download your enquiry, then open your email application. Paste the draft or attach the downloaded file, review the message, and choose whether to send it to {publicContact.email}. No response time or acceptance is guaranteed.</p>
                <div className={styles.controls}>
                  <a href={publicContact.href} className={styles.primary}>Open email app</a>
                  <Link href="/contact" className={styles.resource}>Contact Evans Jep by email</Link>
                </div>
              </>
            )}
            <Link href="/privacy" className={styles.resource}>How your information is handled</Link>
          </section>
        </div>
      )}
      <p className={styles.note} role="status">{status}</p>
      <noscript><p>Preparing and downloading an enquiry requires JavaScript. You can still view the service information and proposed engagement process.</p></noscript>
    </section>
  );
}

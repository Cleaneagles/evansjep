"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { estimateOffer, parseStudioProgress, STUDIO_FIELD_LIMIT, STUDIO_PROGRESS_KEY, studioBrief, studioProjects, type StudioProject } from "@/lib/practice-studio";
import styles from "@/app/studio/studio.module.css";

const eventName = "ej-studio-change";
function snapshot() {
  try { return localStorage.getItem(STUDIO_PROGRESS_KEY) ?? "[]"; }
  catch { return "[]"; }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(eventName, callback);
  };
}
function useCompleted() {
  return parseStudioProgress(useSyncExternalStore(subscribe, snapshot, () => "[]"));
}
function saveCompletion(id: string, complete: boolean) {
  const next = new Set(parseStudioProgress(snapshot()));
  if (complete) next.add(id);
  else next.delete(id);
  try {
    localStorage.setItem(STUDIO_PROGRESS_KEY, JSON.stringify([...next]));
    window.dispatchEvent(new Event(eventName));
    return true;
  } catch {
    return false;
  }
}

export function StudioLibrary() {
  const completed = useCompleted();
  return (
    <section className={styles.library} aria-labelledby="studio-library-title">
      <h2 id="studio-library-title">Your completed practice projects</h2>
      <p>Self-reported completion is saved on this browser only. Draft text and calculator inputs are not saved.</p>
      {completed.length ? (
        <ul className={styles.libraryList}>
          {studioProjects.filter((project) => completed.includes(project.id)).map((project) => (
            <li key={project.id}><Link href={`/studio/${project.id}`}>{project.title}</Link><span>Self-reviewed</span></li>
          ))}
        </ul>
      ) : <p>No practice projects marked complete yet.</p>}
      <Link href="/studio#practice-projects" className={styles.resource}>Browse practice projects</Link>
    </section>
  );
}

function OfferCalculator() {
  const [currency, setCurrency] = useState("NGN");
  const [inputs, setInputs] = useState({ price: "5000", variableCost: "2500", fixedCost: "30000", units: "20" });
  const estimate = estimateOffer(inputs);
  const fields = [
    { id: "price", label: "Price per sale" },
    { id: "variableCost", label: "Variable cost per sale" },
    { id: "fixedCost", label: "Fixed costs for the test period" },
    { id: "units", label: "Planned sales (units)" },
  ] as const;
  const format = (minor: number) => new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "code" }).format(minor / 100);
  return (
    <section className={styles.calculator} aria-labelledby="offer-calculator-title">
      <h2 id="offer-calculator-title">Explore the economics of an offer.</h2>
      <p>Change the hypothetical amounts to see how price, costs and sales affect estimated contribution and simple break-even. All values use one currency; changing it does not convert amounts.</p>
      <div className={styles.fieldGrid}>
        <label className={styles.field}>Currency
          <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
            <option value="NGN">NGN — Nigerian naira</option><option value="USD">USD — US dollar</option><option value="EUR">EUR — euro</option>
          </select>
        </label>
        {fields.map(({ id, label }) => (
          <label key={id} className={styles.field}>{label}
            <input type="text" inputMode={id === "units" ? "numeric" : "decimal"} maxLength={id === "units" ? 6 : 12} value={inputs[id]} onChange={(event) => setInputs((current) => ({ ...current, [id]: event.target.value }))} />
          </label>
        ))}
      </div>
      <div className={styles.results} aria-live="polite" aria-atomic="true">
        {estimate ? (
          <dl>
            <div><dt>Contribution per sale</dt><dd>{format(estimate.contribution)}</dd></div>
            <div><dt>Estimated sales revenue</dt><dd>{format(estimate.sales)}</dd></div>
            <div><dt>Estimated total costs</dt><dd>{format(estimate.totalCost)}</dd></div>
            <div><dt>Estimated result</dt><dd>{format(estimate.result)}</dd></div>
            <div><dt>Simple break-even sales</dt><dd>{estimate.breakEvenUnits === null ? "Not achievable at this contribution" : `${estimate.breakEvenUnits.toLocaleString("en")} units`}</dd></div>
          </dl>
        ) : <p>Enter non-negative amounts with up to two decimal places and whole units (at most six digits). Use a smaller scenario if totals are too large.</p>}
      </div>
      <p className={styles.note}>This teaching model excludes taxes, financing, returns and any costs not entered. It assumes one consistent offer and period, not a sales forecast or financial recommendation. Verify real quotations and demand separately.</p>
    </section>
  );
}

export function PracticeStudio({ project }: { project: StudioProject }) {
  const completed = useCompleted();
  const [temporaryComplete, setTemporaryComplete] = useState<boolean | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState<readonly string[]>([]);
  const [graded, setGraded] = useState(false);
  const [status, setStatus] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const isComplete = temporaryComplete ?? completed.includes(project.id);
  const canComplete = project.fields.every((field) => (values[field.id] ?? "").trim().length > 0) &&
    graded && answer === project.question.correct && checked.length === project.review.length;

  function download() {
    const href = URL.createObjectURL(new Blob([studioBrief(project, values)], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `evans-jep-${project.id}-practice-brief.txt`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(href), 500);
    setStatus("Brief prepared for download. Your text was not submitted.");
  }

  function updateCompletion(complete: boolean) {
    const saved = saveCompletion(project.id, complete);
    setTemporaryComplete(saved ? null : complete);
    setStatus(saved ? (complete ? "Project marked self-reviewed on this browser." : "Completion marker removed.") : "Browser storage unavailable. This completion marker lasts only until you leave the page.");
  }

  return (
    <div className={styles.workspace}>
      {project.id === "business" && <OfferCalculator />}
      <section className={styles.section} aria-labelledby="draft-heading">
        <h2 id="draft-heading">Prepare your own brief.</h2>
        <p>Use fictional or non-confidential examples. Your draft remains in page memory, is not sent to a server, and disappears if you leave or reload. Download it before navigating away.</p>
        <div className={styles.controls}>
          <button type="button" className={styles.secondary} onClick={() => {
            setValues((current) => Object.fromEntries(project.fields.map((field) => [field.id, current[field.id]?.trim() ? current[field.id] : field.example])));
            setChecked([]);
            setStatus("Synthetic example added to empty fields only.");
          }}>Use sample answers</button>
          <button type="button" className={styles.secondary} onClick={() => setConfirmClear(true)} disabled={!Object.values(values).some(Boolean)}>Clear draft</button>
        </div>
        {confirmClear && <div className={styles.confirm}><p>Remove your current draft text?</p><div className={styles.controls}><button type="button" className={styles.primary} onClick={() => { setValues({}); setChecked([]); setConfirmClear(false); setStatus("Draft cleared."); }}>Confirm clear</button><button type="button" className={styles.secondary} onClick={() => setConfirmClear(false)}>Cancel</button></div></div>}
        <div className={styles.draft}>
          {project.fields.map((field) => (
            <div key={field.id} className={styles.draftField}>
              <label htmlFor={`field-${field.id}`}>{field.label}</label>
              <p id={`hint-${field.id}`}>{field.prompt}</p>
              <textarea id={`field-${field.id}`} aria-describedby={`hint-${field.id}`} rows={4} maxLength={STUDIO_FIELD_LIMIT} value={values[field.id] ?? ""} onChange={(event) => { setValues((current) => ({ ...current, [field.id]: event.target.value })); setChecked([]); }} />
            </div>
          ))}
        </div>
        <button type="button" className={styles.primary} onClick={download}>Download practice brief</button>
      </section>
      <section className={styles.section} aria-labelledby="studio-check-heading">
        <h2 id="studio-check-heading">Check your understanding.</h2>
        <fieldset className={styles.questions}>
          <legend>{project.question.prompt}</legend>
          {project.question.options.map((option, index) => (
            <label className={styles.option} key={option}><input type="radio" name="studio-answer" checked={answer === index} onChange={() => { setAnswer(index); setGraded(false); }} />{option}</label>
          ))}
        </fieldset>
        <button type="button" className={styles.secondary} disabled={answer === null} onClick={() => setGraded(true)}>Check answer</button>
        {graded && <div className={styles.feedback} role="status"><strong>{answer === project.question.correct ? "Correct." : "Not quite. Review the principle and try again."}</strong><p>{project.question.explanation}</p></div>}
        <fieldset className={styles.questions}>
          <legend>Review your draft against these criteria.</legend>
          {project.review.map((criterion) => <label key={criterion} className={styles.option}><input type="checkbox" checked={checked.includes(criterion)} onChange={(event) => setChecked((current) => event.target.checked ? [...current, criterion] : current.filter((item) => item !== criterion))} />{criterion}</label>)}
        </fieldset>
        <section className={styles.completion} aria-label="Practice completion">
          <h3>{isComplete ? "Project marked self-reviewed." : "Ready to mark this project complete?"}</h3>
          <p>Complete the draft, answer the question correctly and review each criterion. Completion is self-reported, not a certificate or professional assessment.</p>
          <div className={styles.controls}>
            {isComplete ? <button type="button" className={styles.secondary} onClick={() => updateCompletion(false)}>Remove completion marker</button> : <button type="button" className={styles.primary} disabled={!canComplete} onClick={() => updateCompletion(true)}>Mark project complete</button>}
            <Link href="/my-library" className={styles.secondary}>My Library</Link>
          </div>
        </section>
      </section>
      <p className={styles.note} role="status">{status}</p>
      <noscript><p>Read the example and method without JavaScript. The interactive draft, calculator, self-check and download require JavaScript.</p></noscript>
    </div>
  );
}

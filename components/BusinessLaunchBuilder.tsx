"use client";

import Link from "next/link";
import { type ChangeEvent, useState } from "react";
import {
  type BusinessDraft, type BusinessNumericKey, type BusinessTaskId, type BusinessTextKey,
  type ScenarioId, businessChecklist, businessCurrencies, businessFileName, businessFinancialIssues,
  businessModelLimitations, businessMoneyFields, businessPlanFields, businessPlanIssues, businessProjectBytes,
  businessVolumeFields, buildBusinessModel, createBusinessDraft, formatBusinessMoney, parseBusinessMoney, parseBusinessUnits, readBusinessDraft,
} from "@/lib/business-kit";
import { buildBusinessArchive } from "@/lib/business-kit-archive";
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

const scenarioNames = { low: "Low", base: "Base", high: "High" };

export function BusinessLaunchBuilder() {
  const [draft, setDraft] = useState<BusinessDraft>(createBusinessDraft);
  const [scenarioId, setScenarioId] = useState<ScenarioId>("base");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [showFinancialIssues, setShowFinancialIssues] = useState(false);
  const [showPlanIssues, setShowPlanIssues] = useState(false);
  const model = buildBusinessModel(draft);
  const planIssues = businessPlanIssues(draft);
  const financialIssues = businessFinancialIssues(draft);
  const scenario = model?.scenarios.find((item) => item.id === scenarioId);
  const format = (minor: number) => formatBusinessMoney(minor, draft.currency);

  function editPlan(key: BusinessTextKey, value: string) {
    setDraft((current) => ({ ...current, plan: { ...current.plan, [key]: value } }));
    setStatus("");
  }

  function editNumber(key: BusinessNumericKey, value: string) {
    setDraft((current) => ({ ...current, numbers: { ...current.numbers, [key]: value } }));
    setStatus("");
  }

  function toggleTask(id: BusinessTaskId, checked: boolean) {
    setDraft((current) => ({
      ...current, completed: checked ? [...current.completed.filter((value) => value !== id), id] : current.completed.filter((value) => value !== id),
    }));
    setStatus("");
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(""); setStatus("");
    if (file.size > businessProjectBytes) { setError("Choose a Business Launch Kit project JSON smaller than 100 KB."); return; }
    try {
      const restored = readBusinessDraft(JSON.parse(await file.text()));
      if (!restored) { setError("This is not a valid Business Launch Kit project. Your current draft has not changed."); return; }
      setDraft(restored);
      setShowFinancialIssues(false);
      setShowPlanIssues(false);
      setStatus("Saved project reopened. Review your assumptions before exporting.");
    } catch {
      setError("The selected file could not be read as a project. Your current draft has not changed.");
    }
  }

  function saveDraft() {
    setStatus(""); setError("");
    const valid = readBusinessDraft(draft);
    if (!valid) { setError("Remove unsupported characters or reduce the length of your inputs before saving."); return; }
    downloadFile(new Blob([JSON.stringify(valid, null, 2)], { type: "application/json" }), `${businessFileName(valid)}-project.json`);
    setStatus("Draft prepared for download. You can reopen the JSON here.");
  }

  function exportPackage() {
    setStatus(""); setError(""); setShowFinancialIssues(true); setShowPlanIssues(true);
    if (planIssues.length || financialIssues.length) {
      setError("Complete the highlighted planning and financial fields first, or save an unfinished draft as JSON.");
      return;
    }
    try {
      const zip = buildBusinessArchive(draft);
      downloadFile(new Blob([zip.buffer], { type: "application/zip" }), `${businessFileName(draft)}-business-kit.zip`);
      setStatus("Business kit prepared for download. Extract the ZIP and open the files in your preferred tools.");
    } catch { setError("The package could not be created. Review your input or save your draft first."); }
  }

  function reset() {
    if (!window.confirm("Discard this unsaved business draft? Save a project file first if you want to keep it.")) return;
    setDraft(createBusinessDraft());
    setShowFinancialIssues(false);
    setShowPlanIssues(false);
    setStatus("New blank business plan opened.");
    setError("");
  }

  return (
    <div className={styles.builder}>
      <nav className={styles.steps} aria-label="Business kit sections">
        <a href="#business-plan">Business plan</a>
        <a href="#financial-model">Financial model</a>
        <a href="#launch-checklist">Launch checklist</a>
        <a href="#business-files">Save and download</a>
      </nav>

      <section className={styles.section} id="business-plan" aria-labelledby="plan-heading">
        <div className={styles.sectionOpening}>
          <h2 id="plan-heading">Make your idea concrete.</h2>
          <p>Start with the actual people, need and offer. Record evidence separately from assumptions. Fields marked required are needed for a complete package.</p>
        </div>
        <fieldset className={styles.panel}>
          <legend>Working business plan</legend>
          <div className={styles.fieldGrid}>
            {businessPlanFields.map((field) => (
              <div className={styles.field} key={field.id}>
                <label htmlFor={`plan-${field.id}`}>{field.label}{field.required ? " (required)" : " (optional)"}</label>
                {field.id === "name" ?
                  <input id={`plan-${field.id}`} value={draft.plan[field.id]} maxLength={field.max} onChange={(event) => editPlan(field.id, event.target.value)} aria-describedby={`hint-${field.id}`} aria-invalid={showPlanIssues && !draft.plan[field.id].trim()} /> :
                  <textarea id={`plan-${field.id}`} value={draft.plan[field.id]} maxLength={field.max} rows={4} onChange={(event) => editPlan(field.id, event.target.value)} aria-describedby={`hint-${field.id}`} aria-invalid={showPlanIssues && field.required && !draft.plan[field.id].trim()} />}
                <p className={styles.hint} id={`hint-${field.id}`}>{field.hint}</p>
              </div>
            ))}
          </div>
          {showPlanIssues && planIssues.length > 0 && <ul className={styles.issues}>{planIssues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
          <a href="#financial-model" className={styles.textLink}>Continue to financial assumptions</a>
        </fieldset>
      </section>

      <section className={styles.section} id="financial-model" aria-labelledby="finance-heading">
        <div className={styles.sectionOpening}>
          <h2 id="finance-heading">Understand the numbers.</h2>
          <p>Model one saleable item, order or paid service at a consistent price. Enter your own estimates, including zero where appropriate. These are planning assumptions, not confirmed market data.</p>
        </div>
        <fieldset className={styles.panel}>
          <legend>Financial assumptions</legend>
          <div className={styles.field}>
            <label htmlFor="business-currency">Currency</label>
            <select id="business-currency" value={draft.currency} onChange={(event) => {
              const currency = businessCurrencies.find((item) => item === event.target.value);
              if (currency) setDraft((current) => ({ ...current, currency }));
            }}>
              {businessCurrencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
            </select>
            <p className={styles.hint}>Changing currency relabels amounts; it does not convert them.</p>
          </div>
          <div className={styles.fieldGrid}>
            {businessMoneyFields.map((field) => (
              <div className={styles.field} key={field.id}>
                <label htmlFor={`number-${field.id}`}>{field.label} ({draft.currency})</label>
                <input id={`number-${field.id}`} inputMode="decimal" maxLength={16} value={draft.numbers[field.id]} onChange={(event) => editNumber(field.id, event.target.value)} aria-describedby={`number-hint-${field.id}`} aria-invalid={showFinancialIssues && (parseBusinessMoney(draft.numbers[field.id]) === undefined || (field.id === "price" && parseBusinessMoney(draft.numbers[field.id]) === 0))} placeholder="0.00" />
                <p className={styles.hint} id={`number-hint-${field.id}`}>{field.hint}</p>
              </div>
            ))}
          </div>
          <p className={styles.hint}>Enter amounts in the selected currency using digits and an optional decimal point; omit currency symbols and grouping commas.</p>
          <h3>Monthly sales assumptions</h3>
          <p>Enter a lower, central and higher volume to compare possible outcomes. The same volume repeats each month for twelve months.</p>
          <div className={styles.three}>
            {businessVolumeFields.map((field) => (
              <div className={styles.field} key={field.id}>
                <label htmlFor={`number-${field.id}`}>{field.label}</label>
                <input id={`number-${field.id}`} inputMode="numeric" maxLength={16} value={draft.numbers[field.id]} onChange={(event) => editNumber(field.id, event.target.value)} aria-invalid={showFinancialIssues && (parseBusinessUnits(draft.numbers[field.id]) === undefined || financialIssues.includes("Monthly sales must be ordered low ≤ base ≤ high."))} placeholder="0" />
              </div>
            ))}
          </div>
          <button type="button" className={styles.secondary} onClick={() => setShowFinancialIssues(true)}>Check assumptions</button>
          {showFinancialIssues && financialIssues.length > 0 && <ul className={styles.issues}>{financialIssues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
        </fieldset>
        <section className={styles.resultPanel} aria-labelledby="results-heading">
          <h3 id="results-heading">Live scenario comparison</h3>
          {!model ? <p>Complete every financial assumption to calculate the three scenarios. No sample figures are used.</p> : <>
            <dl className={styles.metrics}>
              <div><dt>Contribution per unit</dt><dd>{format(model.contributionPerUnit)}</dd></div>
              <div><dt>Monthly break-even volume</dt><dd>{model.breakEvenUnits === null ? "Not attainable" : `${model.breakEvenUnits.toLocaleString("en")} units`}</dd></div>
              <div><dt>Cash after startup costs</dt><dd>{format(model.assumptions.availableCash - model.assumptions.startupCost)}</dd></div>
            </dl>
            {model.contributionPerUnit <= 0 && <p className={styles.warning}>The selling price does not exceed variable cost. Positive unit sales do not create a positive contribution toward fixed costs in this model.</p>}
            <div className={styles.three}>
              {model.scenarios.map((item) => (
                <article className={styles.scenario} key={item.id}>
                  <h4>{scenarioNames[item.id]} scenario · {item.units.toLocaleString("en")} units/month</h4>
                  <dl className={styles.scenarioValues}>
                    <div><dt>Monthly revenue</dt><dd>{format(item.monthlySales)}</dd></div>
                    <div><dt>Monthly operating result</dt><dd className={item.monthlyResult < 0 ? styles.negative : undefined}>{format(item.monthlyResult)}</dd></div>
                    <div><dt>Annual operating result</dt><dd>{format(item.annualResult)}</dd></div>
                    <div><dt>Minimum modeled starting cash</dt><dd>{format(item.minimumStartingCash)}</dd></div>
                    <div><dt>Additional modeled cash gap</dt><dd>{format(item.additionalCashNeeded)}</dd></div>
                    <div><dt>First modeled shortfall</dt><dd>{item.firstMonthCashShortfall === null ? "None in model" : item.firstMonthCashShortfall === 0 ? "At startup" : `Month ${item.firstMonthCashShortfall}`}</dd></div>
                    <div><dt>Closing cash, month 12</dt><dd>{format(item.closingCash)}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
            <div className={styles.field}>
              <label htmlFor="cash-flow-scenario">View monthly cash flow</label>
              <select id="cash-flow-scenario" value={scenarioId} onChange={(event) => {
                const selected = model.scenarios.find((item) => item.id === event.target.value);
                if (selected) setScenarioId(selected.id);
              }}>
                {model.scenarios.map((item) => <option key={item.id} value={item.id}>{scenarioNames[item.id]} scenario</option>)}
              </select>
            </div>
            {scenario && <div className={styles.tableWrap}>
              <table className={styles.cashTable}>
                <caption>{scenarioNames[scenario.id]} scenario cash flow ({draft.currency})</caption>
                <thead><tr><th scope="col">Period</th><th scope="col">Cash in</th><th scope="col">Cash out</th><th scope="col">Closing cash</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Startup</th><td>{format(0)}</td><td>{format(model.assumptions.startupCost)}</td><td>{format(model.assumptions.availableCash - model.assumptions.startupCost)}</td></tr>
                  {scenario.months.map((month) => <tr key={month.month}><th scope="row">{month.month}</th><td>{format(month.sales)}</td><td>{format(month.variableExpenses + month.fixedExpenses)}</td><td className={month.closingCash < 0 ? styles.negative : undefined}>{format(month.closingCash)}</td></tr>)}
                </tbody>
              </table>
            </div>}
          </>}
          <p className={styles.limitations}>{businessModelLimitations}</p>
        </section>
      </section>

      <section className={styles.section} id="launch-checklist" aria-labelledby="checklist-heading">
        <div className={styles.sectionOpening}>
          <h2 id="checklist-heading">Prepare for a small launch.</h2>
          <p>Mark only tasks you have actually completed. This is your own preparation record, not certification or business readiness approval.</p>
        </div>
        <fieldset className={styles.panel}>
          <legend>Your launch checklist</legend>
          <p className={styles.hint}>{draft.completed.length} of {businessChecklist.length} tasks marked complete</p>
          {businessChecklist.map((task) => <label key={task.id} className={styles.checkItem}>
            <input type="checkbox" checked={draft.completed.includes(task.id)} onChange={(event) => toggleTask(task.id, event.target.checked)} />
            <span><span className={styles.phase}>{task.phase}</span>{task.title}</span>
          </label>)}
        </fieldset>
      </section>

      <section className={styles.section} id="business-files" aria-labelledby="files-heading">
        <div className={styles.sectionOpening}>
          <h2 id="files-heading">Keep the work you have done.</h2>
          <p>Save an incomplete JSON draft at any time. The complete ZIP contains your working plan, financial-assumption CSV, scenario summary, 39 cash-flow rows (including startup for each scenario), launch checklist, project JSON and instructions. CSVs are editable snapshots, not live spreadsheet formulas; reopen the project here to recalculate.</p>
        </div>
        <div className={styles.panel}>
          <div className={styles.fileButtons}>
            <button type="button" className={styles.primary} onClick={exportPackage}>Download business kit (.zip)</button>
            <button type="button" className={styles.secondary} onClick={saveDraft}>Save working project (.json)</button>
            <button type="button" className={styles.secondary} onClick={reset}>Start a new plan</button>
          </div>
          {planIssues.length > 0 || financialIssues.length > 0 ? <p className={styles.hint}>Complete the required plan and financial assumptions for the full ZIP. You can save the working JSON now.</p> : <p className={styles.hint}>All required input fields are present. Review the model and actual evidence before deciding whether to proceed.</p>}
          <div className={styles.field}>
            <label htmlFor="business-import">Reopen a saved business project</label>
            <input id="business-import" type="file" accept=".json,application/json" onChange={importProject} />
          </div>
          <p className={styles.hint}>Your draft stays in this page's memory; nothing is uploaded or synchronized. Save a local copy before leaving, and avoid entering confidential records.</p>
          <p className={styles.status} role="status">{status}</p>
          {error && <p className={styles.issues} role="alert">{error}</p>}
        </div>
        <div className={styles.support}>
          <h3>When you need implementation support.</h3>
          <p>Review the working plan, then optionally prepare a separate professional enquiry. Nothing you enter here is automatically sent to Evans Jep.</p>
          <Link className={styles.primary} href="/services/business">Explore business and idea development services</Link>
          <Link className={styles.textLink} href="/templates">Build your website with the Website Launch Kit</Link>
        </div>
      </section>
      <noscript><p>The editor and downloadable files require JavaScript. No information is submitted to a server.</p></noscript>
    </div>
  );
}

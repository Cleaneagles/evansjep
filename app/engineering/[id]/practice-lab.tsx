"use client";
import { useState } from "react";
import { errorBudget, releaseDecision, retrievalMetrics } from "../../../lib/engineering-models";
import styles from "../../intellectual.module.css";

function BudgetLab() {
  const [total, setTotal] = useState(10000);
  const [failures, setFailures] = useState(12);
  const [target, setTarget] = useState(9990);
  const result = errorBudget(total, failures, target);
  return (
    <section className={styles.practiceLab} aria-labelledby="budget-lab">
      <h2 id="budget-lab">Error budget laboratory</h2>
      <p>Change the synthetic measurement window, objective and unsuccessful requests. The model counts request outcomes, not time-based availability or latency.</p>
      <label>Eligible requests: {total}<input type="range" min="0" max="10000" step="100" value={total} onChange={e => { const count = Number(e.target.value); setTotal(count); setFailures(previous => Math.min(previous, count)); }} /></label>
      <div><label htmlFor="budget-target">Target success rate</label><select id="budget-target" value={target} onChange={e => setTarget(Number(e.target.value))}><option value="9900">99%</option><option value="9990">99.9%</option><option value="9999">99.99%</option></select></div>
      <label>Unsuccessful requests: {failures}<input type="range" min="0" max={Math.min(total, 100)} value={failures} onChange={e => setFailures(Number(e.target.value))} /></label>
      <div role="status">
        <p>Allowed failures: {result.allowed}. Remaining budget: {result.remaining}.</p>
        <p>{result.meets === null ? "Insufficient evidence: no eligible requests." : `${result.successPercent?.toFixed(3)}% observed success — objective ${result.meets ? "met" : "missed"}.`}</p>
      </div>
    </section>
  );
}

function RetrievalLab() {
  const [relevant, setRelevant] = useState(3);
  const [irrelevant, setIrrelevant] = useState(2);
  const result = retrievalMetrics(4, relevant, irrelevant);
  const display = (n: number | null) => n === null ? "Undefined (none retrieved)" : `${(100 * n).toFixed(1)}%`;
  return (
    <section className={styles.practiceLab} aria-labelledby="retrieval-lab">
      <h2 id="retrieval-lab">Retrieval quality laboratory</h2>
      <p>Four of ten synthetic documents are relevant. Choose how many relevant and irrelevant documents a hypothetical search returns. This demonstrates retrieval metrics, not a live AI search.</p>
      <label>Relevant retrieved: {relevant}<input type="range" min="0" max="4" value={relevant} onChange={e => setRelevant(Number(e.target.value))} /></label>
      <label>Irrelevant retrieved: {irrelevant}<input type="range" min="0" max="6" value={irrelevant} onChange={e => setIrrelevant(Number(e.target.value))} /></label>
      <div className={styles.labMeasures} role="status">
        <div><p>Precision: {display(result.precision)}</p>{result.precision !== null && <meter aria-label="Precision" min="0" max="1" value={result.precision} />}</div>
        <div><p>Recall: {display(result.recall)}</p>{result.recall !== null && <meter aria-label="Recall" min="0" max="1" value={result.recall} />}</div>
      </div>
      <p>Precision = relevant retrieved / all retrieved; recall = relevant retrieved / all relevant. No precision is reported when nothing was retrieved.</p>
    </section>
  );
}

function ReleaseLab() {
  const [build, setBuild] = useState(true);
  const [checks, setChecks] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [promoted, setPromoted] = useState(false);
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const eligible = build && checks && authorized;
  const stages = [
    ["Artifact", build], ["Candidate checks", checks], ["Authorization", authorized], ["Promotion", eligible && promoted], ["Live checks", eligible && promoted && healthy === true],
  ] as const;
  return (
    <section className={styles.practiceLab} aria-labelledby="release-lab">
      <h2 id="release-lab">Release decision laboratory</h2>
      <p>Simulate the stages of a release. Nothing is deployed or connected to a real service.</p>
      <fieldset className="workspace-fields">
        <legend>Candidate evidence</legend>
        <label><input type="checkbox" checked={build} onChange={e => { setBuild(e.target.checked); setPromoted(false); setHealthy(null); }} /> Exact artifact built</label>
        <label><input type="checkbox" checked={checks} onChange={e => { setChecks(e.target.checked); setPromoted(false); setHealthy(null); }} /> Candidate checks passed</label>
        <label><input type="checkbox" checked={authorized} onChange={e => { setAuthorized(e.target.checked); setPromoted(false); setHealthy(null); }} /> Release explicitly authorized</label>
        <label><input type="checkbox" checked={promoted} disabled={!eligible} onChange={e => { setPromoted(e.target.checked); setHealthy(null); }} /> Promote synthetic artifact</label>
        <div><label htmlFor="release-live-verification">Live verification</label><select id="release-live-verification" disabled={!eligible || !promoted} value={healthy === null ? "pending" : healthy ? "passed" : "failed"} onChange={e => setHealthy(e.target.value === "pending" ? null : e.target.value === "passed")}><option value="pending">Not run</option><option value="passed">Passed</option><option value="failed">Failed</option></select></div>
      </fieldset>
      <ol className={styles.labFlow} aria-label="Release stage flow">{stages.map(([label, done]) => <li key={label}><strong>{label}</strong><span>{done ? "Complete" : "Pending"}</span></li>)}</ol>
      <p role="status">{releaseDecision(build, checks, authorized, promoted, healthy)}</p>
    </section>
  );
}

export function PracticeLab({ kind }: { kind: "observability" | "retrieval" | "release-engineering" }) {
  return kind === "observability" ? <BudgetLab /> : kind === "retrieval" ? <RetrievalLab /> : <ReleaseLab />;
}

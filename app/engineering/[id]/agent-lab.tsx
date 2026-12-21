"use client";
import { useState } from "react";
import { agentDecision, classificationMetrics } from "../../../lib/agent-learning-models";

export function AgentLab() {
  const [input, setInput] = useState({
    authenticated: true,
    inScope: true,
    validArguments: true,
    write: true,
    approved: false,
    dependencyReady: true,
    failed: false,
    idempotent: false,
  });
  const fields = [
    ["authenticated", "Authenticated actor"],
    ["inScope", "Action within authorized scope"],
    ["validArguments", "Arguments validated"],
    ["write", "Action modifies a resource"],
    ["approved", "Independent human approval"],
    ["dependencyReady", "Prerequisite completed"],
    ["failed", "Previous attempt failed or timed out"],
    ["idempotent", "Retry is verified safe"],
  ] as const;
  return (
    <section>
      <h2>Agent execution policy laboratory</h2>
      <p>Change the conditions of a synthetic tool proposal. No external tool is called. Approval cannot override missing identity, scope or validation.</p>
      <div className="workspace-form">
        {fields.map(([key, label]) => (
          <label key={key}>
            <input type="checkbox" checked={input[key]} onChange={(e) => setInput({ ...input, [key]: e.target.checked })} />
            {label}
          </label>
        ))}
      </div>
      <p role="status">Policy decision: {agentDecision(input)}.</p>
      <p>Experiment: approve an out-of-scope write, then restore scope and simulate a failed non-idempotent operation. Observe why neither is eligible for automatic execution.</p>
    </section>
  );
}

export function EvaluationLab() {
  const [counts, setCounts] = useState({ tp: 40, fp: 10, fn: 10, tn: 40 });
  const metrics = classificationMetrics(counts.tp, counts.fp, counts.fn, counts.tn);
  const format = (value: number | null) => value === null ? "Undefined" : (value * 100).toFixed(1) + "%";
  const fields = [["tp", "True positives"], ["fp", "False positives"], ["fn", "False negatives"], ["tn", "True negatives"]] as const;
  return (
    <section>
      <h2>Classification evaluation laboratory</h2>
      <p>Explore a synthetic binary classifier confusion matrix. These counts are not measured AI performance.</p>
      <div className="workspace-form">
        {fields.map(([key, label]) => (
          <label key={key}>
            {label}: {counts[key]}
            <input type="range" min={0} max={100} value={counts[key]} onChange={(e) => setCounts({ ...counts, [key]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
      <p role="status">Precision: {format(metrics.precision)}. Recall: {format(metrics.recall)}. Accuracy: {format(metrics.accuracy)}.</p>
      <p>Experiment: increase false negatives while keeping true negatives high. Accuracy can conceal poor detection of the positive class.</p>
    </section>
  );
}

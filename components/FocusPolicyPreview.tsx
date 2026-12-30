"use client";

import { useState } from "react";
import { agentDecision } from "@/lib/agent-learning-models";

const scenarios = [
  { id: "read", label: "Read public information", inScope: true, write: false, approved: false },
  { id: "write", label: "Change a record without approval", inScope: true, write: true, approved: false },
  { id: "outside", label: "Approved action outside scope", inScope: false, write: true, approved: true },
] as const;

export function FocusPolicyPreview() {
  const [scenario, setScenario] = useState<(typeof scenarios)[number]["id"]>("read");
  const selected = scenarios.find(item => item.id === scenario) ?? scenarios[0];
  const decision = agentDecision({
    authenticated: true, inScope: selected.inScope, validArguments: true, write: selected.write,
    approved: selected.approved, dependencyReady: true, failed: false, idempotent: false,
  });
  return (
    <div className="ej-policy-preview">
      <fieldset>
        <legend>Proposed agent action</legend>
        {scenarios.map(item => (
          <label key={item.id}><input type="radio" name="home-agent-scenario" checked={item.id === scenario} onChange={() => setScenario(item.id)} />{item.label}</label>
        ))}
      </fieldset>
      <div className="ej-policy-result" role="status"><span>Policy decision</span><strong>{decision}</strong></div>
      <p className="ej-demo-notice">Synthetic policy simulation. No AI service or external tool is called.</p>
    </div>
  );
}

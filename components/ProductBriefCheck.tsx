"use client";

import { useState } from "react";

const checks = [
  { id: "problem", title: "User problem", evidence: "A student needs to find useful learning material without starting over each time." },
  { id: "outcome", title: "Observable outcome", evidence: "A student can find, save and resume one resource." },
  { id: "test", title: "Testable assumption", evidence: "A short usability test can show whether a saved resource is easy to resume." },
  { id: "scope", title: "Minimum scope", evidence: "A small fictional catalogue and local bookmarks are enough to test the workflow." },
] as const;

type CheckId = (typeof checks)[number]["id"];

export function ProductBriefCheck() {
  const [selected, setSelected] = useState<CheckId[]>([]);
  return (
    <div className="ej-brief-check">
      <fieldset>
        <legend>Review the sample brief</legend>
        {checks.map(check => (
          <label key={check.id}>
            <input type="checkbox" checked={selected.includes(check.id)} onChange={event => {
              const checked = event.currentTarget.checked;
              setSelected(current => checked ? [...current, check.id] : current.filter(id => id !== check.id));
            }} />
            <span><strong>{check.title}</strong><span>{check.evidence}</span></span>
          </label>
        ))}
      </fieldset>
      <div className="ej-brief-result">
        <p role="status">{selected.length} of {checks.length} brief elements reviewed. {selected.length === checks.length ? "Ready for a practice test." : "Review the remaining elements."}</p>
        <button type="button" disabled={selected.length === 0} onClick={() => setSelected([])}>Reset</button>
      </div>
      <p className="ej-applied-note">A learning exercise only. This does not validate a real product or authorize a launch.</p>
    </div>
  );
}

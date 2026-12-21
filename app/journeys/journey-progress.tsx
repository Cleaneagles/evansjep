"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Step = { id: string; title: string; domain: string; exercise: string };
const key = "evans-jep-journey-systems-v1";

export function JourneyProgress({ steps }: { steps: Step[] }) {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved)) setDone(steps.filter(step => saved.includes(step.id)).map(step => step.id));
    } catch { /* Progress is optional. */ }
  }, [steps]);
  function toggle(id: string, checked: boolean) {
    const next = checked ? [...new Set([...done, id])] : done.filter(value => value !== id);
    setDone(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep session progress. */ }
  }
  return (
    <section aria-label="Learning milestones">
      <p><label>Completed lessons <progress max={steps.length || 1} value={done.length} /></label> {done.length} of {steps.length}</p>
      <ol className="editorial-list">
        {steps.map((step, index) => (
          <li key={step.id}>
            <small>Step {index + 1} · {step.domain}</small>
            <h3><Link href={`/engineering/${step.id}`}>{step.title}</Link></h3>
            <p>{step.exercise}</p>
            <label style={{ display: "inline-flex", alignItems: "center", gap: ".75rem", minHeight: 44 }}>
              <input type="checkbox" checked={done.includes(step.id)} onChange={event => toggle(step.id, event.target.checked)} /> Mark lesson complete
            </label>
          </li>
        ))}
      </ol>
      <p>Progress is stored on this device only. No account or cloud synchronization is required.</p>
    </section>
  );
}

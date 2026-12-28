"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Step = { id: string; title: string; domain: string; exercise: string; minutes: number };
type Journey = { id: string; title: string; description: string; steps: Step[] };
// Preserve earlier systems-journey marks; progress is shared by lesson ID.
const key = "evans-jep-journey-systems-v1";

export function JourneyProgress({ journeys }: { journeys: Journey[] }) {
  const [selected, setSelected] = useState(journeys[0].id);
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      const valid = new Set(journeys.flatMap(journey => journey.steps.map(step => step.id)));
      if (Array.isArray(saved)) setDone([...new Set(saved.filter(id => typeof id === "string" && valid.has(id)))]);
    } catch { /* Progress is optional. */ }
    setLoaded(true);
  }, [journeys]);
  function toggle(id: string, checked: boolean) {
    const next = checked ? [...new Set([...done, id])] : done.filter(value => value !== id);
    setDone(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep session progress. */ }
  }
  const journey = journeys.find(item => item.id === selected) ?? journeys[0];
  const steps = journey.steps;
  const completed = steps.filter(step => done.includes(step.id)).length;
  const next = steps.find(step => !done.includes(step.id));
  return (
    <>
      <div className="workspace-form">
        <label htmlFor="learning-journey">Learning journey</label>
        <select id="learning-journey" value={selected} onChange={event => setSelected(event.target.value)}>
          {journeys.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </div>
      <section aria-label="Learning milestones">
        <h2>{journey.title}</h2>
        <p>{journey.description}</p>
        <p>{steps.length} lessons · Suggested {steps.reduce((sum, step) => sum + step.minutes, 0)} minutes</p>
        <p><label>Completed lessons <progress max={steps.length || 1} value={completed} /></label> {completed} of {steps.length}</p>
        {next ? <p><Link className="text-link" href={`/engineering/${next.id}`}>Continue: {next.title}</Link></p> : <p>All lessons marked complete. Review exercises at any time.</p>}
        <ol className="editorial-list">
          {steps.map((step, index) => (
            <li key={step.id}>
              <small>Step {index + 1} · {step.domain} · {step.minutes} minutes</small>
              <h3><Link href={`/engineering/${step.id}`}>{step.title}</Link></h3>
              <p>{step.exercise}</p>
              <label style={{ display: "inline-flex", alignItems: "center", gap: ".75rem", minHeight: 44 }}>
                <input type="checkbox" disabled={!loaded} checked={done.includes(step.id)} onChange={event => toggle(step.id, event.target.checked)} /> Mark lesson complete
              </label>
            </li>
          ))}
        </ol>
        <p>Progress is stored on this device only. No account or cloud synchronization is required.</p>
      </section>
    </>
  );
}

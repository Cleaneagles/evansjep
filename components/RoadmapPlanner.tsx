"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { changeRoadmapProgress, parseRoadmapProgress, ROADMAP_STORAGE_KEY, roadmapWorksheet, startingPoints, type RoadmapProgress, type StartingPoint } from "@/lib/starting-points";
import styles from "@/app/start/start.module.css";

const eventName = "ej-starting-points-change";

function getSnapshot() {
  try { return localStorage.getItem(ROADMAP_STORAGE_KEY) ?? "{}"; }
  catch { return "{}"; }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(eventName, callback);
  };
}

function useProgress() {
  return parseRoadmapProgress(useSyncExternalStore(subscribe, getSnapshot, () => "{}"));
}

function save(progress: RoadmapProgress) {
  try {
    localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(progress));
    window.dispatchEvent(new Event(eventName));
    return true;
  } catch { return false; }
}

export function RoadmapPlanner({ point, origin, serviceHref }: { point: StartingPoint; origin: string; serviceHref?: string }) {
  const stored = useProgress();
  const [temporary, setTemporary] = useState<RoadmapProgress | null>(null);
  const [message, setMessage] = useState("");
  const progress = temporary ?? stored;
  const completed = progress[point.id] ?? [];

  function persist(next: RoadmapProgress) {
    if (save(next)) {
      setTemporary(null);
      setMessage("");
    } else {
      setTemporary(next);
      setMessage("Browser storage is unavailable. Your checkmarks will last only until you leave this page.");
    }
  }

  function download() {
    const href = URL.createObjectURL(new Blob([roadmapWorksheet(point, completed, origin)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = `evans-jep-${point.id}-worksheet.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 500);
    setMessage("Your worksheet is ready to save.");
  }

  return (
    <div className={styles.planner}>
      <section className={styles.summary} aria-labelledby="roadmap-outcome">
        <h2 id="roadmap-outcome">Your intended outcome</h2>
        <p>{point.outcome}</p>
        <p className={styles.progressText} role="status">{completed.length} of {point.steps.length} stages complete</p>
        <progress value={completed.length} max={point.steps.length} aria-label="Roadmap completion" />
      </section>
      <ol className={styles.steps} aria-label="Your roadmap">
        {point.steps.map((step, index) => (
          <li className={styles.step} key={step.id}>
            <div className={styles.stepTitle}><span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><h2>{step.title}</h2></div>
            <p>{step.action}</p>
            <div className={styles.deliverable}><strong>What to prepare</strong><span>{step.deliverable}</span></div>
            {step.resource && <Link className={styles.resource} href={step.resource.href}>{step.resource.title}</Link>}
            <label className={styles.check}>
              <input type="checkbox" checked={completed.includes(step.id)} aria-label={`Mark complete: ${step.title}`} onChange={(event) => persist(changeRoadmapProgress(temporary ?? parseRoadmapProgress(getSnapshot()), point.id, step.id, event.target.checked))} />
              Mark complete
            </label>
          </li>
        ))}
      </ol>
      <div className={styles.controls}>
        <button className={styles.primary} type="button" onClick={download}>Download worksheet</button>
        <button className={styles.secondary} type="button" disabled={!completed.length} onClick={() => {
          const next = { ...(temporary ?? parseRoadmapProgress(getSnapshot())) };
          delete next[point.id];
          persist(next);
        }}>Reset this roadmap</button>
      </div>
      {message && <p className={styles.note} role="status">{message}</p>}
      <noscript><p className={styles.note}>You can read the roadmap without JavaScript. Saving progress and downloading the worksheet require JavaScript.</p></noscript>
      <p className={styles.note}>Checkmarks are stored only in this browser, not in an account. Worksheets are generated on your device. Keep any completed notes private. This roadmap is a self-guided planning resource, not a certification or commitment to services. <Link href="/privacy">Privacy</Link></p>
      <section className={styles.next} aria-labelledby="roadmap-practice">
        <h2 id="roadmap-practice">Apply the roadmap.</h2>
        <p>Work through a related practical project, prepare your own brief and check your understanding.</p>
        <Link className={styles.primary} href={`/studio/${point.id}`}>Open the practice project</Link>
      </section>
      <section className={styles.next} aria-labelledby="roadmap-next">
        <h2 id="roadmap-next">Your next direction</h2>
        <p>{point.next.description}</p>
        <Link className={styles.primary} href={point.next.href}>{point.next.title}</Link>
        {serviceHref && <Link className={styles.resource} href={serviceHref}>Explore related professional services</Link>}
        <Link className={styles.resource} href="/start">Choose another starting point</Link>
      </section>
    </div>
  );
}

export function RoadmapLibrary() {
  const progress = useProgress();
  const started = startingPoints.filter((point) => (progress[point.id]?.length ?? 0) > 0);
  return (
    <section className={styles.library} aria-labelledby="library-roadmaps">
      <h2 id="library-roadmaps">Your starting-point roadmaps</h2>
      <p>Continue planning a business, skill, idea, product or organization. Progress is stored in this browser only.</p>
      {started.length ? <ul className={styles.libraryList}>{started.map((point) => (
        <li className={styles.libraryEntry} key={point.id}><Link href={`/start/${point.id}`}>{point.title}</Link><span>{progress[point.id]?.length} of {point.steps.length} stages complete</span></li>
      ))}</ul> : <p>No roadmap stages have been marked complete yet.</p>}
      <Link href="/start">Find your starting point</Link>
    </section>
  );
}

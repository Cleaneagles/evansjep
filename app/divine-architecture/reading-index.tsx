"use client";
import Link from "next/link";
import { useState } from "react";
import { readingRecords, scriptureLink, relatedReadings } from "../../lib/divine-architecture/reading";
import styles from "./platform.module.css";
export function ReadingIndex() {
  const [q, setQ] = useState(""),
    [kind, setKind] = useState("All");
  const results = readingRecords.filter(
    (r) =>
      (kind === "All" || r.kind === kind) &&
      [r.title, r.reference].join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <section className={styles.section}>
      <h2>Scripture reading index</h2>
      <p>
        Reading references and study titles are taxonomy and learning prompts, not approved theological
        interpretations. Links open a KJV passage; review the complete context.
      </p>
      <div className="workspace-form">
        <label>
          Search by subject or Scripture
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label>
          Collection type
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {["All", "Genesis", "Pillar", "Collection", "Subject", "Study topic"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>
      <p role="status">{results.length} reading records</p>
      <ul>
        {results.map((r) => (
          <li key={r.id}>
            <Link href={r.href}>{r.title}</Link> · {r.kind} ·{" "}
            <a href={scriptureLink(r.reference)}>{r.reference}</a>
            {r.kind === "Study topic" && " (awaiting editorial review)"}
            <details>
              <summary>Related readings by biblical book</summary>
              <ul>
                {relatedReadings(r).map((x) => (
                  <li key={x.id}>
                    <Link href={x.href}>{x.title}</Link> — {x.reference}
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
      {!results.length && <p>No matching reading records.</p>}
    </section>
  );
}

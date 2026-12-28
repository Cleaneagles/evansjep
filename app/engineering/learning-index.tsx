"use client";
import Link from "next/link";
import { useState } from "react";
import { lessons, pathways } from "../../lib/engineering-lessons";
import { curriculum } from "../../lib/learning-curriculum";
import styles from "../intellectual.module.css";
export function LearningIndex() {
  const [query, setQuery] = useState("");
  const [path, setPath] = useState("");
  const [level, setLevel] = useState("");
  const selected = pathways.find((p) => p.title === path);
  const match = lessons.filter(
    (l) =>
      (!level || curriculum[l.id]?.level === level) &&
      (!selected || selected.ids.some((id) => id === l.id)) &&
      [l.domain, l.title, l.principle, l.exercise].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section>
      <h2>Learning pathways</h2>
      <div className="workspace-form">
        <label>
          Search technical lessons
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label>
          Pathway
          <select value={path} onChange={(e) => setPath(e.target.value)}>
            <option value="">All domains</option>
            {pathways.map((p) => (
              <option key={p.title}>{p.title}</option>
            ))}
          </select>
        </label>
        <label>
          Difficulty
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All levels</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </label>
      </div>
      <p role="status">{match.length} lessons</p>
      <ul className={styles.directory}>
        {match.map((l) => (
          <li key={l.id}>
            <p>
              {l.domain} · {curriculum[l.id]?.level} · {curriculum[l.id]?.minutes} min
            </p>
            <h3>
              <Link href={"/engineering/" + l.id}>{l.title}</Link>
            </h3>
            <p>{l.principle}</p>
          </li>
        ))}
      </ul>
      {!match.length && <p>No matching lessons.</p>}
    </section>
  );
}

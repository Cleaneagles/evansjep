"use client";

import Link from "next/link";
import { useState } from "react";

export type PublicationSummary = {
  href: string;
  title: string;
  description: string;
  date: string;
  topics: string[];
};

export function PublicationIndex({ entries }: { entries: PublicationSummary[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const topics = [...new Set(entries.flatMap((entry) => entry.topics))].sort();
  const terms = query.trim().toLocaleLowerCase("en").split(/\s+/u);
  const matches = entries.filter((entry) => {
    const text = [entry.title, entry.description, ...entry.topics].join(" ").toLocaleLowerCase("en");
    return (!topic || entry.topics.includes(topic)) && terms.every((term) => text.includes(term));
  });

  return (
    <section aria-label="Publication archive">
      <div className="archive-filters">
        <label>
          Search publications
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Topic
          <select value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">All topics</option>
            {topics.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <p role="status" className="publication-meta">
        {matches.length} {matches.length === 1 ? "publication" : "publications"}
      </p>
      <ul className="editorial-list">
        {matches.map((entry) => (
          <li key={entry.href}>
            <time className="publication-meta" dateTime={entry.date}>
              {entry.date}
            </time>
            <h2>
              <Link href={entry.href}>{entry.title}</Link>
            </h2>
            <p>{entry.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

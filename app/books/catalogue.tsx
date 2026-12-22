"use client";
import Link from "next/link";
import { useState } from "react";
import { catalogueSearch, type Book } from "../../lib/book-catalogue";
import styles from "../intellectual.module.css";
type Listing = Pick<
  Book,
  | "slug"
  | "title"
  | "description"
  | "author"
  | "topics"
  | "editions"
  | "status"
  | "contents"
  | "samples"
  | "related"
>;
export function Catalogue({ records }: { records: Listing[] }) {
  const [q, setQ] = useState(""),
    [format, setFormat] = useState("");
  const results = catalogueSearch(records, q, format);
  return (
    <section id="publication-catalogue" tabIndex={-1} aria-labelledby="catalogue">
      <h2 id="catalogue">Catalogue</h2>
      {records.length > 0 && <div className="workspace-form">
        <label>
          Search publications
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label>
          Format
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">All formats</option>
            <option value="pdf">PDF</option>
            <option value="epub">EPUB</option>
          </select>
        </label>
      </div>}
      {records.length > 0 && <p role="status">{results.length} approved publications</p>}
      {results.length ? (
        <ul className={styles.directory}>
          {results.map((b) => (
            <li key={b.slug}>
              <h3>
                <Link href={"/books/" + b.slug}>{b.title}</Link>
              </h3>
              <p>{b.author}</p>
              <p>{b.description}</p>
              <p>{[...new Set(b.editions.map((e) => e.format.toUpperCase()))].join(" · ")}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {records.length
            ? "No publications match this search."
            : "No approved publications are available yet."}
        </p>
      )}
    </section>
  );
}

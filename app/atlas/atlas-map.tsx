"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./atlas.module.css";

type Pathway = { title: string; description: string; links: { href: string; label: string }[] };

export function AtlasMap({ pathways }: { pathways: Pathway[] }) {
  const [active, setActive] = useState(0);
  const selected = pathways[active];
  if (!selected) return null;
  return (
    <section className={styles.atlas} aria-label="Interactive knowledge map">
      <div className={styles.map}>
        <svg viewBox="0 0 320 240" aria-hidden="true" className={styles.lines}>
          <path d="M160 120L160 35M160 120L55 205M160 120L265 205" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className={styles.core}>Knowledge<br />&amp; purpose</div>
        {pathways.map((pathway, index) => (
          <button key={pathway.title} type="button" className={styles.node} data-node={index} aria-pressed={active === index} onClick={() => setActive(index)}>{pathway.title}</button>
        ))}
      </div>
      <div className={styles.detail} aria-live="polite">
        <h2>{selected.title}</h2>
        <p>{selected.description}</p>
        <ul className="editorial-list">
          {selected.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}

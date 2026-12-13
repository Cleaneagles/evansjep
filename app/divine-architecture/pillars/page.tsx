import type { Metadata } from "next";
import Link from "next/link";
import { pillars } from "../../../lib/divine-architecture/catalog";
import styles from "../platform.module.css";

export const metadata: Metadata = { title: "The Twelve Pillars | Evans Jep", robots: { index: false, follow: false } };

export default function PillarsPage() {
  return <article className={styles.platform}>
    <header className={styles.hero}>
      <p className={styles.eyebrow}>Biblical Human Development</p>
      <h1>The Twelve Pillars</h1>
      <p>A structured Scripture reading framework for human development. Detailed studies remain subject to editorial review.</p>
    </header>
    <section className={styles.section} aria-labelledby="pillar-directory">
      <h2 id="pillar-directory">Explore the pillars</h2>
      <ol className={styles.directory}>{pillars.map((pillar, index) => <li key={pillar.id}>
        <Link href={`/divine-architecture/pillars/${pillar.id}`}>
          <span className={styles.eyebrow}>Pillar {String(index + 1).padStart(2,"0")}</span>
          <h3>{pillar.title}</h3>
          <p>{pillar.reference}</p>
        </Link>
      </li>)}</ol>
      <Link href="/divine-architecture">Return to The Divine Architecture</Link>
    </section>
  </article>;
}

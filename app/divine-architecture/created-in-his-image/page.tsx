import type { Metadata } from "next";
import Link from "next/link";
import styles from "../platform.module.css";

export const metadata: Metadata = {
  title: "Created in His Image | Evans Jep",
  robots: { index: false, follow: false },
};
const references = [
  "Genesis 1:26–28",
  "Genesis 2:7",
  "Genesis 2:15",
  "Genesis 9:6",
  "Psalm 8:4–8",
  "James 3:9",
  "Ephesians 2:10",
  "Colossians 3:10",
  "Romans 8:29",
];

export default function ImagePage() {
  return (
    <article className={styles.platform}>
      <header className={styles.hero}>
        <h1>Created in His Image</h1>
        <p>Created in His Image. Entrusted with Purpose. Called to Build.</p>
      </header>
      <section className={styles.section} aria-labelledby="reading">
        <h2 id="reading">Foundational Scripture reading guide</h2>
        <p>
          Explore these passages in their literary context. Detailed studies are awaiting editorial
          verification.
        </p>
        <ul>
          {references.map((reference) => (
            <li key={reference}>{reference}</li>
          ))}
        </ul>
        <Link href="/divine-architecture/creation">Return to the Genesis Foundation</Link>
        <Link href="/divine-architecture">Return to The Divine Architecture</Link>
      </section>
    </article>
  );
}

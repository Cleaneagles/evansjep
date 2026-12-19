import Link from "next/link";
import { studies, publicStudies } from "../../../lib/divine-architecture/studies";
import { scriptureLink } from "../../../lib/divine-architecture/reading";
import styles from "../platform.module.css";
export const metadata = { title: "Foundational studies", robots: { index: false, follow: false } };
export default function Studies() {
  const approved = publicStudies(studies);
  return (
    <main className={styles.platform}>
      <header className={styles.hero}>
        <h1>Foundational studies</h1>
        <p>Scripture reading records, separate from unpublished studies.</p>
      </header>
      <section className={styles.section}>
        <h2>Available approved studies</h2>
        {approved.length ? (
          approved.map((s) => (
            <article key={s.id}>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))
        ) : (
          <p>No reviewed studies have been approved for publication.</p>
        )}
        <h2>Study topics for reading and review</h2>
        <ul>
          {studies.map((s) => (
            <li key={s.id}>
              <strong>{s.title}</strong> — <a href={scriptureLink(s.reference)}>{s.reference}</a> ·
              Awaiting review
            </li>
          ))}
        </ul>
        <Link href="/divine-architecture">Back to Scripture index</Link>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { creation } from "../../../lib/divine-architecture/catalog";
import styles from "../platform.module.css";

export const metadata: Metadata = {
  title: "The Genesis Foundation | Evans Jep",
  robots: { index: false, follow: false },
};

export default function CreationPage() {
  return (
    <article className={styles.platform}>
      <header className={styles.hero}>
        <h1>Before Humanity Built Anything, God Was Already the Creator.</h1>
        <blockquote>In the beginning God created the heaven and the earth.</blockquote>
        <p>Genesis 1:1 · KJV</p>
      </header>
      <section className={styles.section} aria-labelledby="themes">
        <h2 id="themes">Foundational reading guide</h2>
        <p>
          Scripture references for further reading. Interpretive studies are awaiting editorial review.
        </p>
        <ol>
          {creation.map((topic) => (
            <li key={topic.id}>
              <strong>{topic.title}</strong> — {topic.reference}
            </li>
          ))}
        </ol>
        <Link href="/divine-architecture/created-in-his-image">Continue: Created in His Image</Link>
        <Link href="/divine-architecture">Return to The Divine Architecture</Link>
      </section>
    </article>
  );
}

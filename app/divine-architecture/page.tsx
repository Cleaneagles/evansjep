import type { Metadata } from "next";
import Link from "next/link";
import styles from "./platform.module.css";

export const metadata: Metadata = {
  title: "The Divine Architecture | Evans Jep",
  description: "From the Creator of All Things to the Development of Human Potential.",
  robots: { index: false, follow: false },
};

export default function DivineArchitecture() {
  return (
    <main className={styles.platform}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>Evans JEP / The Divine Architecture</p>
        <h1>The Divine Architecture</h1>
        <p>From the Creator of All Things to the Development of Human Potential.</p>
        <p>Created in His Image. Entrusted with Purpose. Called to Build.</p>
      </header>
      <section className={styles.section} aria-labelledby="foundation">
        <h2 id="foundation">Understanding the Creator. Developing the Created. Building with Purpose.</h2>
        <p>This platform is under development. Studies and Scripture resources will become available following editorial verification.</p>
        <nav aria-label="Foundational reading" className={styles.section}>
          <Link href="/divine-architecture/creation">The Genesis Foundation</Link>
          <Link href="/divine-architecture/created-in-his-image">Created in His Image</Link>
          <Link href="/divine-architecture/pillars">The Twelve Pillars</Link>
          <Link href="/divine-architecture/reflections">Editorial Collections</Link>
        </nav>
        <Link href="/god-architect">Explore the existing God Architect section</Link>
      </section>
    </main>
  );
}

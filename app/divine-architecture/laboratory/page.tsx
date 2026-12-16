import Link from "next/link";
import { Reflection } from "./reflection";
import styles from "../platform.module.css";
export const metadata = { title: "Scripture study laboratory", robots: { index: false, follow: false } };
export default function Laboratory() {
  return (
    <main className={styles.platform}>
      <header className={styles.hero}>
        <h1>Development laboratory</h1>
        <p>
          Practice careful reading, separate observation from interpretation, and consider responsible
          application.
        </p>
      </header>
      <section className={styles.section}>
        <Reflection />
        <Link href="/divine-architecture">Return to reading index</Link>
      </section>
    </main>
  );
}

import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { startingPoints } from "@/lib/starting-points";
import styles from "./start.module.css";

export const metadata = pageMetadata("Start here", "Choose a self-guided roadmap for a business, skill, website, idea, product or organization.", "/start");

export default function StartPage() {
  return (
    <main className={styles.page}>
      <header className={styles.opening}>
        <h1>What would you like to achieve?</h1>
        <p>Begin with your goal. Each starting point provides a practical roadmap, a downloadable worksheet and relevant learning or collaboration resources.</p>
      </header>
      <ul className={styles.directory} aria-label="Choose a starting point">
        {startingPoints.map((point) => (
          <li className={styles.directoryItem} key={point.id}>
            <Link href={`/start/${point.id}`} className={styles.directoryLink}>
              <h2>{point.title}</h2>
              <p>{point.description}</p>
              <span className={styles.directoryAction}>Explore roadmap <span aria-hidden="true">→</span></span>
            </Link>
          </li>
        ))}
      </ul>
      <section className={styles.next} aria-labelledby="start-practice">
        <h2 id="start-practice">Put your plan into practice.</h2>
        <p>Use guided projects, fictional worked examples and an editable brief to apply what you are learning.</p>
        <div className={styles.controls}><Link href="/studio" className={styles.primary}>Explore Practice Studio</Link><Link href="/services" className={styles.secondary}>Explore project services</Link></div>
      </section>
      <p className={styles.note}>These are self-guided roadmaps. No account, payment or professional engagement is required. If you have started a roadmap, <Link href="/my-library">continue in My Library</Link>.</p>
    </main>
  );
}

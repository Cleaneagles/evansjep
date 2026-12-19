import { pageMetadata } from "@/lib/metadata";
import { EditorialDistribution } from "@/components/EditorialDistribution";
import Link from "next/link";
import { annualWords } from "../../lib/annual-word";
import styles from "./word.module.css";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata("My Word — Annual reflections", "Annual Christ-centred spiritual reflections and declarations.", "/my-word");
export default function Archive() {
  return (
    <main className={styles.page}>
      <section className={styles.reading}>
        <h1>My Word</h1>
        <p>Annual spiritual reflections by Evans Jep.</p>
        {annualWords.map((w) => (
          <p key={w.year}>
            <Link href={"/my-word/" + w.year}>
              {w.year} — {w.word}
            </Link>
          </p>
        ))}
      </section>
      <EditorialDistribution section="annual" />
    </main>
  );
}

import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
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
      <EnvironmentHero label="My Word" position="center" title="A life that reveals Christ." intro="Established in purpose. Fruitful in works." image={signatureMedia("contemplation.webp", process.env.NEXT_PUBLIC_CONTEMPLATION_IMAGE_URL)} />
      <section className={styles.reading}>
        <h2>My Word</h2>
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

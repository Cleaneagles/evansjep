import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import { EditorialDistribution } from "@/components/EditorialDistribution";
import type { Metadata } from "next";
import Link from "next/link";
import { ReadingIndex } from "./reading-index";
import styles from "./platform.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "The Divine Architecture | Evans Jep",
  description: "From the Creator of All Things to the Development of Human Potential.",
  robots: { index: false, follow: false },
};

export default function DivineArchitecture() {
  return (
    <main className={styles.platform}>
      <EnvironmentHero label="Contemplation" position="center" title="Created in His image." intro="Exploring Scripture, spiritual formation and the responsibility to create." image={signatureMedia("contemplation.webp", process.env.NEXT_PUBLIC_CONTEMPLATION_IMAGE_URL)}><a className="environment-action" href="#foundation">Begin exploring Scripture</a></EnvironmentHero>
      <header className={styles.hero}>
        <h2>The Divine Architecture</h2>
        <p>From the Creator of All Things to the Development of Human Potential.</p>
        <p>Created in His Image. Entrusted with Purpose. Called to Build.</p>
      </header>
      <section className={styles.section} aria-labelledby="foundation">
        <h2 id="foundation" tabIndex={-1}>
          Understanding the Creator. Developing the Created. Building with Purpose.
        </h2>
        <p>
          Explore the reading framework. Original interpretations and studies require editorial approval
          before publication.
        </p>
        <nav aria-label="Foundational reading" className={styles.section}>
          <Link href="/divine-architecture/creation">The Genesis Foundation</Link>
          <Link href="/divine-architecture/created-in-his-image">Created in His Image</Link>
          <Link href="/divine-architecture/pillars">The Twelve Pillars</Link>
          <Link href="/divine-architecture/reflections">Editorial Collections</Link>
        </nav>
        <Link href="/divine-architecture/studies">Foundational studies</Link>
        <Link href="/divine-architecture/laboratory">Development laboratory</Link>
      </section>
      <ReadingIndex />
      <EditorialDistribution section="scripture" />
    </main>
  );
}

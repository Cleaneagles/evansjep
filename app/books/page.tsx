import Link from "next/link";
import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import { EditorialDistribution } from "@/components/EditorialDistribution";
import { books } from "../../lib/books";
import { Catalogue } from "./catalogue";
import styles from "../intellectual.module.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Books & Publications", robots: { index: false, follow: false } };
export default function BooksPage() {
  const records = books().map(({ slug, title, description, author, topics, editions, status }) => ({
    slug,
    title,
    description,
    author,
    topics,
    editions: editions.map((e) => ({
      id: e.id,
      format: e.format,
      label: e.label,
      status: e.status,
      access: "restricted" as const,
    })),
    status,
    contents: [],
    samples: [],
    related: [],
  }));
  return (
    <main className={styles.page}>
      <EnvironmentHero compact label="Publications" position="left" title="Knowledge that endures." intro="A catalogue of approved books and available editions." image={signatureMedia("library.webp", process.env.NEXT_PUBLIC_LIBRARY_IMAGE_URL)} />
      <h2 id="publication-catalogue" tabIndex={-1}>Books &amp; Publications</h2>
      <Catalogue records={records} />
      <EditorialDistribution section="books" />
      {records.length === 0 && (
        <section aria-labelledby="available-reading">
          <h2 id="available-reading">Explore available knowledge</h2>
          <ul className={styles.directory}>
            <li><h3><Link href="/engineering">Engineering Library</Link></h3><p>Study existing technical lessons and exercises.</p></li>
            <li><h3><Link href="/thinking">Insights</Link></h3><p>Explore the intellectual collections.</p></li>
            <li><h3><Link href="/my-library">My Library</Link></h3><p>Organize learning resources on this device.</p></li>
          </ul>
        </section>
      )}
    </main>
  );
}

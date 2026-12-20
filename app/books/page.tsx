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
      <EnvironmentHero label="Publications" position="left" title="Knowledge that endures." intro="Explore approved publications and freely available reading material." image={signatureMedia("library.webp", process.env.NEXT_PUBLIC_LIBRARY_IMAGE_URL)}><a className="environment-action" href="#publication-catalogue">Browse publications</a></EnvironmentHero>
      <h2 id="publication-catalogue" tabIndex={-1}>Books &amp; Publications</h2>
      <Catalogue records={records} />
      <EditorialDistribution section="books" />
    </main>
  );
}

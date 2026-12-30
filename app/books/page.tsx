import { EditorialGateway } from "@/components/EditorialGateway";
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
      <EnvironmentHero compact label="Books & Publications" position="left" title="Knowledge that endures." intro="A catalogue of approved books and available editions." image={signatureMedia("library.webp", process.env.NEXT_PUBLIC_LIBRARY_IMAGE_URL)}><a className="environment-action" href="#publication-catalogue">Explore publications</a></EnvironmentHero>
      <Catalogue records={records} />
      <EditorialDistribution section="books" />
      {records.length === 0 && (
        <EditorialGateway id="available-reading" title="Explore available knowledge" intro="While the publication catalogue awaits approved editions, these existing resources are available to explore." destinations={[
          { title: "Engineering Library", description: "Study technical lessons and practical exercises.", href: "/engineering" },
          { title: "Insights", description: "Explore intellectual collections and areas of inquiry.", href: "/thinking" },
          { title: "My Library", description: "Organize learning resources on this device.", href: "/my-library" },
        ]} />
      )}
    </main>
  );
}

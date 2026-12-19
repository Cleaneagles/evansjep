import { notFound } from "next/navigation";
import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { PublicationArchive } from "@/components/PublicationArchive";
import { collectionNames, publications, type Collection } from "@/lib/publications";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ collection: string }> };

function getCollection(value: string) {
  // Preserve the historical public enterprise URL even before approved records exist.
  if (value === "ventures") return value;
  const record = publications.find(
    ({ collection }) => collection === value && collection !== "thinking",
  );
  if (!record) notFound();
  return record.collection;
}

export function generateStaticParams() {
  return [...new Set<Collection>(["ventures", ...publications.map(({ collection }) => collection)])]
    .filter((collection) => collection !== "thinking")
    .map((collection) => ({ collection }));
}

export async function generateMetadata({ params }: Props) {
  const collection = getCollection((await params).collection);
  const title = collectionNames[collection];
  const metadata = pageMetadata(title, `${title} archive by Evans Jep.`, `/${collection}`);
  return publications.some((record) => record.collection === collection)
    ? metadata
    : { ...metadata, robots: { index: false, follow: false } };
}

export default async function CollectionPage({ params }: Props) {
  const collection = getCollection((await params).collection);
  return (
    <Editorial title={collectionNames[collection]}>
      {publications.some((record) => record.collection === collection) ? (
        <PublicationArchive collection={collection} />
      ) : (
        <section className="reading reading-section">
          <p>No approved independent enterprise records are currently published here.</p>
          <p>
            Evans Jep’s personal platform and independently operated institutions retain distinct
            identities. Explore the <Link href="/pectran">PECTRAN institutional introduction</Link> or{" "}
            <Link href="/collaboration">Ideas &amp; Collaboration</Link>.
          </p>
        </section>
      )}
    </Editorial>
  );
}

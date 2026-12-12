import { notFound } from "next/navigation";
import { Editorial } from "@/components/Editorial";
import { PublicationArchive } from "@/components/PublicationArchive";
import { collectionNames, publications } from "@/lib/publications";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ collection: string }> };

function getCollection(value: string) {
  const record = publications.find(
    ({ collection }) => collection === value && collection !== "thinking",
  );
  if (!record) notFound();
  return record.collection;
}

export function generateStaticParams() {
  return [...new Set(publications.map(({ collection }) => collection))]
    .filter((collection) => collection !== "thinking")
    .map((collection) => ({ collection }));
}

export async function generateMetadata({ params }: Props) {
  const collection = getCollection((await params).collection);
  const title = collectionNames[collection];
  return pageMetadata(title, `${title} archive by Evans Jep.`, `/${collection}`);
}

export default async function CollectionPage({ params }: Props) {
  const collection = getCollection((await params).collection);
  return (
    <Editorial title={collectionNames[collection]}>
      <PublicationArchive collection={collection} />
    </Editorial>
  );
}

import { PublicationIndex } from "./PublicationIndex";
import { publicationPath, publications, type Collection } from "@/lib/publications";

export function PublicationArchive({ collection }: { collection: Collection }) {
  const entries = publications
    .filter((record) => record.collection === collection)
    .map((record) => ({
      href: publicationPath(record),
      title: record.title,
      description: record.description,
      date: record.firstPublished,
      topics: record.topics,
    }));
  return entries.length > 0 ? <PublicationIndex entries={entries} /> : null;
}

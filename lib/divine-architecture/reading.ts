import { creation, pillars, collections, subjects } from "./catalog.ts";
import { studies } from "./studies.ts";
export function scriptureLink(reference: string) {
  return (
    "https://www.biblegateway.com/passage/?search=" +
    encodeURIComponent(reference.replaceAll("–", "-")) +
    "&version=KJV"
  );
}
const subjectReferences: Readonly<Record<string, string>> = {
  adam: "Genesis 2",
  noah: "Genesis 6",
  abraham: "Genesis 12",
  isaac: "Genesis 26",
  jacob: "Genesis 28",
  joseph: "Genesis 41",
  moses: "Exodus 3",
  jethro: "Exodus 18",
  bezalel: "Exodus 31",
  aholiab: "Exodus 31",
  joshua: "Joshua 1",
  deborah: "Judges 4",
  gideon: "Judges 6",
  ruth: "Ruth 1",
  boaz: "Ruth 2",
  samuel: "1 Samuel 3",
  david: "1 Samuel 17",
  jonathan: "1 Samuel 20",
  abigail: "1 Samuel 25",
  solomon: "1 Kings 3",
  "hiram-the-craftsman": "1 Kings 7",
  "proverbs-31-woman": "Proverbs 31",
  elijah: "1 Kings 18",
  elisha: "2 Kings 2",
  daniel: "Daniel 1",
  esther: "Esther 4",
  ezra: "Ezra 7",
  nehemiah: "Nehemiah 1",
  job: "Job 1",
  "jesus-christ": "John 1",
  paul: "Acts 9",
};
export type ReadingRecord = {
  id: string;
  title: string;
  reference: string;
  kind: "Genesis" | "Pillar" | "Collection" | "Subject" | "Study topic";
  href: string;
};
export const readingRecords: readonly ReadingRecord[] = [
  ...creation.map((t) => ({
    ...t,
    id: "creation:" + t.id,
    kind: "Genesis" as const,
    href: "/divine-architecture/creation",
  })),
  ...pillars.map((t) => ({
    ...t,
    id: "pillar:" + t.id,
    kind: "Pillar" as const,
    href: "/divine-architecture/pillars/" + t.id,
  })),
  ...collections.map((t) => ({
    ...t,
    id: "collection:" + t.id,
    kind: "Collection" as const,
    href: "/divine-architecture/reflections/" + t.id,
  })),
  ...subjects.map((t) => ({
    id: "subject:" + t.id,
    title: t.name,
    reference: subjectReferences[t.id],
    kind: "Subject" as const,
    href: "/divine-architecture/subjects/" + t.id,
  })),
  ...studies.map((t) => ({
    id: "study:" + t.id,
    title: t.title,
    reference: t.reference,
    kind: "Study topic" as const,
    href: "/divine-architecture/studies",
  })),
];
export const findSubject = (id: string) => subjects.find((x) => x.id === id);
export const subjectReference = (id: string) => subjectReferences[id];
export function relatedReadings(record: ReadingRecord) {
  const book = record.reference.match(/^(?:[123] )?[A-Za-z]+/)?.[0];
  return readingRecords
    .filter((r) => r.id !== record.id && r.reference.match(/^(?:[123] )?[A-Za-z]+/)?.[0] === book)
    .slice(0, 6);
}

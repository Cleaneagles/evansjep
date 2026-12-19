import {
  publicEditorial,
  type EditorialDocument,
  type EditorialRevision,
} from "./editorial-workflow.ts";

export type ReadingRecord = ReturnType<typeof publicEditorial>[number];
export const readingSections = {
  insights: ["essay", "research", "quotation", "collection"],
  books: ["book", "edition"],
  engineering: ["technical-article", "engineering-lesson", "learning-pathway"],
  scripture: ["biblical-study", "scripture-reference", "character-study"],
  annual: ["annual-declaration"],
} satisfies Record<string, EditorialDocument["kind"][]>;
export type ReadingSection = keyof typeof readingSections;

// A single projection supplies every acceptance reading destination.
// Never infer access to a digital file from an editorial book or edition record.
export function readingSnapshot(revisions: readonly EditorialRevision[], now = new Date()) {
  return publicEditorial(revisions, now);
}
export function sectionRecords(records: readonly ReadingRecord[], section: ReadingSection) {
  const kinds: readonly string[] = readingSections[section];
  return records.filter((r) => kinds.includes(r.kind));
}
export function readingPath(slug: string) {
  return "/editorial-library/" + encodeURIComponent(slug);
}
export function searchReading(
  records: readonly ReadingRecord[],
  input: { q?: string; kind?: string; section?: string },
) {
  const terms = (input.q ?? "").trim().slice(0, 120).toLowerCase().split(/\s+/).filter(Boolean);
  return records.filter((r) => {
    if (input.kind && r.kind !== input.kind) return false;
    if (
      input.section &&
      (!Object.hasOwn(readingSections, input.section) ||
        !sectionRecords([r], input.section as ReadingSection).length)
    )
      return false;
    const text = [r.title, r.summary, r.slug, r.author, r.body, ...r.topics, ...r.scripture]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => text.includes(t));
  });
}

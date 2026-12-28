import { z } from "zod";

const slug = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const webUrl = z.url({ protocol: /^https?$/ });
const collections = ["thinking", "research", "work", "ventures", "journal"] as const;
export type Collection = (typeof collections)[number];

const key = z.object({ collection: z.enum(collections), slug }).strict();
const common = {
  ...key.shape,
  title: text,
  description: text,
  author: text,
  firstPublished: z.iso.date(),
  revised: z.iso.date().optional(),
  topics: z.array(text).min(1),
  approval: z.discriminatedUnion("status", [
    z.object({ status: z.literal("approved"), date: z.iso.date() }).strict(),
    z.object({ status: z.literal("draft") }).strict(),
  ]),
  sections: z.array(z.object({ id: slug, heading: text, markdown: text }).strict()).min(1),
  references: z.array(z.object({ label: text, url: webUrl }).strict()),
  related: z.array(key),
};

const publication = z.discriminatedUnion("collection", [
  z.object({ ...common, collection: z.literal("thinking") }).strict(),
  z.object({ ...common, collection: z.literal("journal") }).strict(),
  z
    .object({
      ...common,
      collection: z.literal("research"),
      question: text,
      researchStatus: z.enum([
        "proposed",
        "exploratory",
        "in progress",
        "experimental",
        "completed",
        "published",
        "archived",
      ]),
    })
    .strict(),
  z
    .object({
      ...common,
      collection: z.literal("work"),
      contribution: text,
      workStatus: z.enum([
        "concept",
        "research",
        "architecture",
        "prototype",
        "development",
        "validation",
        "operational",
        "archived",
      ]),
    })
    .strict(),
  z
    .object({
      ...common,
      collection: z.literal("ventures"),
      relationship: text,
      developmentStatus: text,
      destination: webUrl,
    })
    .strict(),
]);

export type Publication = z.infer<typeof publication>;

export function publicationPath(record: Pick<Publication, "collection" | "slug">) {
  return `/${record.collection}/${record.slug}`;
}

export function publicationBookmark(record: Pick<Publication, "collection" | "slug" | "title">) {
  return {
    id: `publication:${record.collection}:${record.slug}`,
    title:
      record.title.length > 180
        ? `${record.title.slice(0, 179).replace(/[\uD800-\uDBFF]$/, "")}…`
        : record.title,
    href: publicationPath(record),
    kind: "publication" as const,
  };
}

export function publicPublications(input: unknown, asOf = new Date().toISOString().slice(0, 10)): Publication[] {
  const all = z.array(publication).parse(input);
  const paths = new Set<string>();
  const approved = all.filter(({ approval }) => approval.status === "approved");
  const approvedPaths = new Set(approved.map(publicationPath));

  for (const record of all) {
    const path = publicationPath(record);
    if (paths.has(path)) throw new Error(`Duplicate publication path ${path}`);
    paths.add(path);
    if (record.revised && record.revised < record.firstPublished)
      throw new Error(`Invalid revision date in ${path}`);
    if (new Set(record.sections.map(({ id }) => id)).size !== record.sections.length) {
      throw new Error(`Duplicate section ID in ${path}`);
    }
    if (new Set(record.references.map(({ url }) => url)).size !== record.references.length) {
      throw new Error(`Duplicate reference URL in ${path}`);
    }
    if (
      record.approval.status === "approved" &&
      record.related.some((related) => {
        const target = publicationPath(related);
        return target === path || !approvedPaths.has(target);
      })
    )
      throw new Error(`Invalid related publication in ${path}`);
  }

  // A future revision replaces the only stored body; withhold it until eligible.
  // Earlier versions cannot be reconstructed from the public register.
  const eligible = approved.filter(record => record.approval.status === "approved" &&
    record.approval.date <= asOf && record.firstPublished <= asOf && (!record.revised || record.revised <= asOf));
  const eligiblePaths = new Set(eligible.map(publicationPath));
  return eligible.map(record => ({ ...record, related: record.related.filter(item => eligiblePaths.has(publicationPath(item))) })).sort(
    (a, b) =>
      b.firstPublished.localeCompare(a.firstPublished) ||
      publicationPath(a).localeCompare(publicationPath(b)),
  );
}

export const collectionNames: Record<Collection, string> = {
  thinking: "Thinking",
  research: "Research",
  work: "Work",
  ventures: "Ventures",
  journal: "Journal",
};

export function readingMinutes(record: Publication) {
  const words = record.sections
    .map(({ markdown }) => markdown)
    .join(" ")
    .trim()
    .split(/\s+/u).length;
  return Math.max(1, Math.ceil(words / 220));
}

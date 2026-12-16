import { z } from "zod";
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/);
const text = z.string().trim().min(1).max(1000);
const base = {
  id,
  format: z.enum(["pdf", "epub"]),
  label: text,
  status: z.enum(["approved", "draft", "retired"]),
};
const edition = z.discriminatedUnion("access", [
  z
    .object({
      ...base,
      access: z.literal("free"),
      file: z.string().regex(/^\/free-books\/[a-z0-9-]+\.(pdf|epub)$/),
    })
    .strict(),
  z.object({ ...base, access: z.literal("complimentary"), publicationId: id }).strict(),
  z.object({ ...base, access: z.literal("restricted") }).strict(),
]);
const book = z
  .object({
    slug,
    title: text,
    description: text,
    author: text,
    authorBio: text.optional(),
    cover: z
      .string()
      .regex(/^\/covers\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/)
      .optional(),
    topics: z.array(text).max(20),
    status: z.enum(["draft", "review", "published"]),
    approvedAt: z.iso.datetime().optional(),
    publishedAt: z.iso.datetime().optional(),
    contents: z.array(z.object({ id: slug, title: text }).strict()),
    samples: z.array(
      z
        .object({
          id: slug,
          title: text,
          paragraphs: z.array(z.string().trim().min(1).max(10000)).max(100),
        })
        .strict(),
    ),
    editions: z.array(edition),
    related: z.array(slug),
  })
  .strict();
export type Book = z.infer<typeof book>;
export type Edition = z.infer<typeof edition>;
export function publicBooks(input: unknown, now = Date.now()): Book[] {
  const records = z.array(book).parse(input),
    seen = new Set<string>();
  const visible = records.filter(
    (b) =>
      b.status === "published" &&
      b.approvedAt &&
      b.publishedAt &&
      Date.parse(b.approvedAt) <= Date.parse(b.publishedAt) &&
      Date.parse(b.publishedAt) <= now,
  );
  const visibleSlugs = new Set(visible.map((b) => b.slug));
  for (const b of records) {
    if (seen.has(b.slug)) throw new Error("Duplicate book slug");
    seen.add(b.slug);
    for (const values of [b.contents, b.samples, b.editions])
      if (new Set(values.map((v) => v.id)).size !== values.length)
        throw new Error("Duplicate book subrecord");
    if (b.editions.some((e) => e.access === "free" && !e.file.endsWith("." + e.format)))
      throw new Error("Edition file format mismatch");
    if (visibleSlugs.has(b.slug) && b.related.some((r) => r === b.slug || !visibleSlugs.has(r)))
      throw new Error("Invalid related book");
  }
  return visible.map((b) => ({ ...b, editions: b.editions.filter((e) => e.status === "approved") }));
}
export function catalogueSearch(records: readonly Book[], query: string, format: string) {
  const q = query.trim().toLowerCase();
  return records.filter(
    (b) =>
      [b.title, b.description, b.author, ...b.topics].join(" ").toLowerCase().includes(q) &&
      (!format || b.editions.some((e) => e.format === format)),
  );
}

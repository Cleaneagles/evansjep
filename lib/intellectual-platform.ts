export const knowledgeDomains = [
  "Software engineering", "Artificial intelligence", "Systems architecture",
  "Technology infrastructure", "Product development", "Enterprise architecture",
  "Security and digital identity", "Open-source intelligence"
] as const;

export const collaborationCategories = [
  "Idea discussion", "Research collaboration", "Business partnership",
  "Engineering collaboration", "Publishing and media"
] as const;

export type Publication = Readonly<{
  slug: string;
  title: string;
  description: string;
  status: "draft" | "review" | "published";
  approvedAt?: string;
  publishedAt?: string;
  formats: readonly ("pdf" | "epub" | "print" | "audio")[];
}>;

// No unapproved founder manuscripts or private drafts belong in this public repository.
export const publications: readonly Publication[] = [];
export function availablePublications(now = Date.now()) {
  return publications.filter(p => {
    const approved = Date.parse(p.approvedAt ?? "");
    const published = Date.parse(p.publishedAt ?? "");
    return p.status === "published" && Number.isFinite(approved) &&
      Number.isFinite(published) && approved <= published && published <= now;
  });
}

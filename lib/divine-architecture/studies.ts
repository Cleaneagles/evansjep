export type ReviewStatus = "draft" | "in-review" | "approved" | "published" | "archived";
export type Study = Readonly<{
  id: string;
  title: string;
  reference: string;
  status: ReviewStatus;
  body?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  publishedAt?: string;
}>;
const seeds = [
  ["001", "Before Humanity Built Anything, God Was Already the Creator", "Genesis 1:1–31"],
  ["002", "Created in His Image: Responsibility of Human Potential", "Genesis 1:26–28"],
  ["003", "Bezalel: When Divine Calling Meets Technical Excellence", "Exodus 31:1–6"],
  ["004", "Joseph: The Intelligence to Prepare for What Has Not Yet Arrived", "Genesis 41:33–49"],
  ["005", "Jethro: When Leadership Requires the Architecture of Systems", "Exodus 18:13–27"],
  ["006", "Nehemiah: From Burden to Blueprint to Execution", "Nehemiah 1–6"],
  ["007", "Daniel: The Development of an Excellent Mind", "Daniel 1:17–20; 6:3–5"],
  ["008", "David: Integration of Integrity and Skill", "Psalm 78:70–72"],
  ["009", "Abigail: Intelligence That Prevents Destruction", "1 Samuel 25"],
  ["010", "Solomon: When Wisdom Is Not Enough Without Character", "1 Kings 3–11"],
  ["011", "Architecture of Productive Living", "Proverbs 31:10–31"],
  ["012", "When God Chose a Mother's Love to Explain His Own", "Isaiah 49:14–16"],
] as const;
export const studies: readonly Study[] = seeds.map(([id, title, reference]) => ({
  id,
  title,
  reference,
  status: "draft",
}));
export function isPublicStudy(study: Study, now = Date.now()): boolean {
  if (
    study.status !== "published" ||
    !study.body?.trim() ||
    !study.reviewedBy?.trim() ||
    !study.reviewedAt ||
    !study.publishedAt
  )
    return false;
  const reviewed = Date.parse(study.reviewedAt),
    published = Date.parse(study.publishedAt);
  return (
    Number.isFinite(reviewed) && Number.isFinite(published) && reviewed <= published && published <= now
  );
}
export function publicStudies(records: readonly Study[], now = Date.now()): readonly Study[] {
  return records.filter((record) => isPublicStudy(record, now));
}
// This is a presentation filter, not an authorization boundary. Private content must never be committed to a public repository.

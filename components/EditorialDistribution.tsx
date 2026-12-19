import Link from "next/link";
import { readEditorial } from "../lib/appwrite/editorial-reader";
import {
  readingPath,
  sectionRecords,
  type ReadingRecord,
  type ReadingSection,
} from "../lib/editorial-distribution";

export function ReadingCards({ records }: { records: readonly ReadingRecord[] }) {
  return (
    <ul className="workspace-list">
      {records.map((r) => (
        <li key={r.slug}>
          <h3>
            <Link prefetch={false} href={readingPath(r.slug)}>
              {r.title}
            </Link>
          </h3>
          <p>
            {r.author} · {r.publishAt.slice(0, 10)}
          </p>
          <p>{r.summary}</p>
        </li>
      ))}
    </ul>
  );
}

export async function EditorialDistribution({ section }: { section: ReadingSection }) {
  const records = await readEditorial();
  if (!records) return null;
  const visible = sectionRecords(records, section);
  if (!visible.length) return null;
  return (
    <section aria-label="Reviewed editorial material">
      <h2>Reviewed editorial material</h2>
      <p>Isolated editorial reading preview. Edition records do not grant file access.</p>
      <ReadingCards records={visible.slice(0, 6)} />
      <Link prefetch={false} href={"/editorial-library?section=" + section}>
        Browse reviewed material
      </Link>
    </section>
  );
}

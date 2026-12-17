import { readEditorial } from "@/lib/appwrite/editorial-reader";
import { contentKinds } from "@/lib/editorial-workflow";
import { readingSections, searchReading } from "@/lib/editorial-distribution";
import { ReadingCards } from "@/components/EditorialDistribution";
import styles from "../intellectual.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editorial reading library", robots: { index: false, follow: false } };
export default async function EditorialLibrary({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string; section?: string }>;
}) {
  const records = await readEditorial();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const kind = typeof params.kind === "string" ? params.kind : "";
  const section = typeof params.section === "string" ? params.section : "";
  const visible = records && searchReading(records, { q: query, kind, section });
  return (
    <main className={styles.page}>
      <h1>Editorial reading library</h1>
      {records !== null && (
        <form method="get" className="workspace-form">
          <label>
            Search approved records
            <input name="q" type="search" defaultValue={query} maxLength={120} />
          </label>
          <label>
            Content type
            <select name="kind" defaultValue={kind}>
              <option value="">All content</option>
              {contentKinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Knowledge area
            <select name="section" defaultValue={section}>
              <option value="">All areas</option>
              {Object.keys(readingSections).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button type="submit">Search</button>
        </form>
      )}
      {records === null ? (
        <p>The independently reviewed editorial reading service is not available.</p>
      ) : !visible?.length ? (
        <p>No matching published editorial records.</p>
      ) : (
        <ReadingCards records={visible} />
      )}
    </main>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { readEditorial } from "@/lib/appwrite/editorial-reader";
import { slugSchema } from "@/lib/editorial-workflow";
import { readingPath } from "@/lib/editorial-distribution";
import { EditorialMarkdown } from "@/components/EditorialMarkdown";
import styles from "../../intellectual.module.css";

export const dynamic = "force-dynamic";
// Keep all acceptance destinations unindexed and avoid private or stale social metadata.
export const metadata = { title: "Editorial reading", robots: { index: false, follow: false } };

export default async function ReadingDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugSchema.safeParse(slug).success) notFound();
  const records = await readEditorial();
  const r = records?.find((x) => x.slug === slug);
  if (!records || !r) notFound();
  const related = records.filter((x) => r.related.includes(x.slug));
  return (
    <main className={styles.page}>
      <Link prefetch={false} href="/editorial-library">
        Editorial reading library
      </Link>
      <article className="workspace-preview">
        <p>
          {r.kind} · {r.classification}
        </p>
        <h1>{r.title}</h1>
        <p>
          {r.author} · {r.publishAt.slice(0, 10)}
        </p>
        <p>{r.summary}</p>
        {["book", "edition"].includes(r.kind) && (
          <p>This approved reading record does not confer access to a protected digital edition.</p>
        )}
        <EditorialMarkdown body={r.body} />
        {r.scripture.length > 0 && <p>Scripture references: {r.scripture.join("; ")}</p>}
        {r.references.length > 0 && (
          <section aria-label="References">
            <h2>References</h2>
            <ul>
              {r.references.map((x) => (
                <li key={x.url + x.title}>
                  <a href={x.url} rel="noreferrer">
                    {x.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {related.length > 0 && (
          <section aria-label="Related reading">
            <h2>Related reading</h2>
            <ul>
              {related.map((x) => (
                <li key={x.slug}>
                  <Link prefetch={false} href={readingPath(x.slug)}>
                    {x.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </main>
  );
}

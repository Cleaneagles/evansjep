import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { collections } from "../../../../lib/divine-architecture/catalog";
import styles from "../../platform.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return collections.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `${collections.find((item) => item.id === id)?.title ?? "Collection not found"} | Evans Jep`,
    robots: { index: false, follow: false },
  };
}
export default async function CollectionPage({ params }: Props) {
  const { id } = await params;
  const index = collections.findIndex((item) => item.id === id);
  const item = collections[index];
  if (!item) notFound();
  const previous = collections[index - 1],
    next = collections[index + 1];
  return (
    <article className={styles.platform}>
      <header className={styles.hero}>
        <h1>{item.title}</h1>
        <p>Foundational reading: {item.reference}</p>
      </header>
      <section className={styles.section} aria-labelledby="reflection">
        <h2 id="reflection">Reading and contemplation</h2>
        <p>
          Read the passage in context. Consider its central thought, the distinction between Scripture
          and personal interpretation, and questions for further study.
        </p>
        <p>Editorial reflections will appear after review and publication approval.</p>
        <nav className={styles.pager} aria-label="Collection navigation">
          {previous && (
            <Link href={`/divine-architecture/reflections/${previous.id}`}>
              Previous: {previous.title}
            </Link>
          )}
          <Link href="/divine-architecture/reflections">All collections</Link>
          {next && <Link href={`/divine-architecture/reflections/${next.id}`}>Next: {next.title}</Link>}
        </nav>
      </section>
    </article>
  );
}

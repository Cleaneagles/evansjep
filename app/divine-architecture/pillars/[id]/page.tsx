import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pillars } from "../../../../lib/divine-architecture/catalog";
import styles from "../../platform.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return pillars.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pillar = pillars.find((item) => item.id === id);
  return {
    title: pillar ? `${pillar.title} | Evans Jep` : "Pillar not found",
    robots: { index: false, follow: false },
  };
}
export default async function PillarPage({ params }: Props) {
  const { id } = await params;
  const index = pillars.findIndex((item) => item.id === id);
  const pillar = pillars[index];
  if (!pillar) notFound();
  const previous = pillars[index - 1],
    next = pillars[index + 1];
  return (
    <article className={styles.platform}>
      <header className={styles.hero}>
        <h1>{pillar.title}</h1>
        <p>Foundational Scripture: {pillar.reference}</p>
      </header>
      <section className={styles.section} aria-labelledby="reading">
        <h2 id="reading">Reading and reflection</h2>
        <p>
          Read {pillar.reference} in its surrounding context. The following prompts are reading
          exercises, not authoritative interpretations.
        </p>
        <ol>
          <li>What does the passage explicitly say?</li>
          <li>What is its literary and historical context?</li>
          <li>How might its principles inform responsible practical development?</li>
          <li>What limitations should be considered before applying them?</li>
        </ol>
        <p>
          Detailed studies, supporting passages and development pathways await editorial verification.
        </p>
        <nav aria-label="Pillar navigation" className={styles.pager}>
          {previous && (
            <Link href={`/divine-architecture/pillars/${previous.id}`}>Previous: {previous.title}</Link>
          )}
          <Link href="/divine-architecture/pillars">All twelve pillars</Link>
          {next && <Link href={`/divine-architecture/pillars/${next.id}`}>Next: {next.title}</Link>}
        </nav>
      </section>
    </article>
  );
}

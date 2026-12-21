import Link from "next/link";
import { notFound } from "next/navigation";
import { subjects } from "../../../../lib/divine-architecture/catalog";
import {
  findSubject,
  scriptureLink,
  subjectReference,
} from "../../../../lib/divine-architecture/reading";
import { SaveResource } from "../../../../components/LocalLibrary";
import styles from "../../platform.module.css";
type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return subjects.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  return {
    title: findSubject((await params).id)?.name ?? "Subject not found",
    robots: { index: false, follow: false },
  };
}
export default async function SubjectPage({ params }: Props) {
  const person = findSubject((await params).id);
  if (!person) notFound();
  const reference = subjectReference(person.id);
  return (
    <main className={styles.platform}>
      <header className={styles.hero}>
        <h1>{person.name}</h1>
        <p>
          {person.kind === "christology"
            ? "Christological reading, not an ordinary human development case study."
            : "Biblical subject reading guide."}
        </p>
      </header>
      <section className={styles.section}>
        <a href={scriptureLink(reference)}>Read {reference} (KJV)</a>
        <SaveResource
          resource={{
            id: "scripture:subject:" + person.id,
            title: person.name,
            href: "/divine-architecture/subjects/" + person.id,
            kind: "scripture",
            progress: 0,
          }}
        />
        <h2>Study prompts</h2>
        <ol>
          <li>Identify the passage, speaker and audience.</li>
          <li>Distinguish the narrative’s explicit statements from interpretations.</li>
          <li>Record questions and competing explanations before drawing practical conclusions.</li>
        </ol>
        <p>Editorial case studies are awaiting approval; no founder interpretation is presented.</p>
        <Link href="/divine-architecture/laboratory">Open study laboratory</Link>
        <Link href="/divine-architecture">Scripture index</Link>
      </section>
    </main>
  );
}

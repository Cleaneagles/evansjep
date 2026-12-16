import Link from "next/link";
import { notFound } from "next/navigation";
import { findLesson, lessons } from "../../../lib/engineering-lessons";
import { SaveResource } from "../../../components/LocalLibrary";
import { Lab } from "./lab";
import styles from "../../intellectual.module.css";
type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return lessons.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  return {
    title: findLesson((await params).id)?.title ?? "Lesson not found",
    robots: { index: false, follow: false },
  };
}
export default async function LessonPage({ params }: Props) {
  const l = findLesson((await params).id);
  if (!l) notFound();
  return (
    <main className={styles.page}>
      <Link href="/engineering">Engineering Library</Link>
      <p>{l.domain}</p>
      <h1>{l.title}</h1>
      <SaveResource
        resource={{
          id: "engineering:" + l.id,
          title: l.title,
          href: "/engineering/" + l.id,
          kind: "engineering",
          progress: 0,
        }}
      />
      <section>
        <h2>Principle</h2>
        <p>{l.principle}</p>
        <h2>Worked example</h2>
        <p>{l.example}</p>
      </section>
      {l.lab && <Lab kind={l.lab} />}
      <section>
        <h2>Practical exercise</h2>
        <p>{l.exercise}</p>
        <details>
          <summary>Review criteria</summary>
          <p>{l.check}</p>
        </details>
        <h2>Further reading</h2>
        <a href={l.reference.url}>{l.reference.title}</a>
      </section>
      <Link href="/my-library">Review learning progress</Link>
    </main>
  );
}

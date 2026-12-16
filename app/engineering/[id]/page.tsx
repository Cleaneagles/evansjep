import Link from "next/link";
import { notFound } from "next/navigation";
import { findLesson, lessons } from "../../../lib/engineering-lessons";
import { SaveResource } from "../../../components/LocalLibrary";
import { curriculum } from "../../../lib/learning-curriculum";
import { Assessment } from "./assessment";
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
  const plan = curriculum[l.id];
  return (
    <main className={styles.page}>
      <Link href="/engineering">Engineering Library</Link>
      <p>{l.domain}</p>
      <h1>{l.title}</h1>
      {plan && (
        <section>
          <p>
            {plan.level} · Suggested {plan.minutes} minutes
          </p>
          <h2>Prerequisites</h2>
          {plan.prerequisites.length ? (
            <ul>
              {plan.prerequisites.map((id) => (
                <li key={id}>
                  <Link href={"/engineering/" + id}>{findLesson(id)?.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No formal prerequisites.</p>
          )}
        </section>
      )}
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
      {plan?.diagram && (
        <section>
          <h2>Architecture flow</h2>
          <pre className="workspace-preview">{plan.diagram}</pre>
        </section>
      )}
      {plan?.code && (
        <section>
          <h2>Reproducible JavaScript example</h2>
          <p>
            Run locally with Node.js or a browser console. This is a synthetic teaching example, not a
            production system.
          </p>
          <pre className="workspace-preview">
            <code>{plan.code}</code>
          </pre>
        </section>
      )}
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
      <Assessment id={l.id} />
      <Link href="/my-library">Review learning progress</Link>
    </main>
  );
}

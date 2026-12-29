import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { findLesson, lessons } from "../../../lib/engineering-lessons";
import { SaveResource } from "../../../components/LocalLibrary";
import { curriculum } from "../../../lib/learning-curriculum";
import { Assessment } from "./assessment";
import { StorefrontDemo } from "@/components/StorefrontDemo";
import { StorefrontDownload } from "@/components/StorefrontDownload";
import { AgentLab, EvaluationLab } from "./agent-lab";
import { Lab } from "./lab";
import { PracticeLab } from "./practice-lab";
import { LatencyLab } from "./latency-lab";
import { SystemsLab } from "./systems-lab";
import { QuorumLab, TrafficLab } from "./traffic-lab";
import styles from "../../intellectual.module.css";
type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return lessons.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const lesson = findLesson((await params).id);
  if (!lesson) notFound();
  return pageMetadata(lesson.title, lesson.principle, `/engineering/${lesson.id}`);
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
      {l.id === "storefront" && (
        <section id="storefront-template" aria-labelledby="storefront-template-title">
          <h2 id="storefront-template-title">Try the online store template.</h2>
          <p>Change the quantities and watch the subtotal update. The downloadable starter is a self-contained HTML file with CSS and JavaScript; it runs offline with fictional data.</p>
          <StorefrontDemo />
          <StorefrontDownload />
          <h3>Build beyond this demo</h3>
          <p>Replace the sample catalogue, choose a real content and inventory model, then design server-side validation, accessibility, payment authorization and delivery. The starter deliberately implements none of these live commerce capabilities.</p>
          <Link href="/studio/website">Prepare a website project brief</Link>
          <Link href="/services/commerce">Explore professional commerce development</Link>
        </section>
      )}
      {l.lab && <Lab kind={l.lab} />}
      {l.id === "architecture" && <SystemsLab kind="cache" />}
      {l.id === "architecture" && <LatencyLab />}
      {l.id === "distributed" && <SystemsLab kind="reliability" />}
      {l.id === "database" && <SystemsLab kind="transaction" />}
      {l.id === "cloud" && <TrafficLab />}
      {l.id === "distributed" && <QuorumLab />}
      {l.id === "agents" && <AgentLab />}
      {l.id === "ai" && <EvaluationLab />}
      {(l.id === "observability" || l.id === "retrieval" || l.id === "release-engineering") && <PracticeLab kind={l.id} />}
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
      <section>
        <h2>Continue learning</h2>
        <ul>
          {lessons.filter((next) => curriculum[next.id]?.prerequisites.includes(l.id)).map((next) => (
            <li key={next.id}>
              <Link href={`/engineering/${next.id}`}>{next.title}</Link>
            </li>
          ))}
        </ul>
        <Link href="/engineering">Explore all learning pathways</Link>
      </section>
      <Link href="/my-library">Review learning progress</Link>
    </main>
  );
}

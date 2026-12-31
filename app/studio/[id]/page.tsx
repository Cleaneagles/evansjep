import Link from "next/link";
import { notFound } from "next/navigation";
import { PracticeStudio } from "@/components/PracticeStudio";
import { pageMetadata } from "@/lib/metadata";
import { findStudioProject, studioProjects } from "@/lib/practice-studio";
import { serviceForRoadmap } from "@/lib/professional-services";
import { findStartingPoint } from "@/lib/starting-points";
import styles from "../studio.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return studioProjects.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const project = findStudioProject((await params).id);
  if (!project) notFound();
  return pageMetadata(project.title, project.description, `/studio/${project.id}`);
}

export default async function StudioProjectPage({ params }: Props) {
  const project = findStudioProject((await params).id);
  if (!project) notFound();
  const point = findStartingPoint(project.id);
  const service = serviceForRoadmap(project.id);
  return (
    <main className={styles.page}>
      <header className={styles.opening}>
        <Link className={styles.back} href="/studio">All practice projects</Link>
        <p className={styles.kicker}>Suggested {project.minutes} minutes · Self-guided</p>
        <h1>{project.title}</h1>
        <p>{project.description}</p>
      </header>
      <section className={styles.outcome} aria-labelledby="practice-outcome">
        <h2 id="practice-outcome">What you will prepare</h2>
        <p>{project.outcome}</p>
        {project.id === "website" && <p><Link href="/templates">Customize and download your own website</Link></p>}
        {project.id === "business" && <p><Link href="/products/business-launch-kit">Create your own business plan and financial model</Link></p>}
        {point && <Link href={`/start/${point.id}`}>Review the related roadmap</Link>}
      </section>
      <section className={styles.scenario} aria-labelledby="practice-example">
        <h2 id="practice-example">Work through an example.</h2>
        <p>{project.scenario}</p>
      </section>
      <section className={styles.section} aria-labelledby="practice-steps">
        <h2 id="practice-steps">Practice the method.</h2>
        <ol className={styles.steps}>
          {project.steps.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.instruction}</p></li>)}
        </ol>
      </section>
      <PracticeStudio key={project.id} project={project} />
      <section className={styles.next} aria-labelledby="practice-resources">
        <h2 id="practice-resources">Deepen your understanding.</h2>
        <ul className={styles.resources}>
          {project.resources.map((resource) => <li key={resource.href}><Link href={resource.href}>{resource.title}</Link></li>)}
        </ul>
        {service && <Link href={`/services/${service.id}`} className={styles.primary}>Explore related professional services</Link>}
        <Link href="/studio" className={styles.secondary}>Explore another project</Link>
      </section>
    </main>
  );
}

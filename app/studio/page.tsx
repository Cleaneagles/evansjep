import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { signatureMedia } from "@/lib/signature-media";
import { studioProjects } from "@/lib/practice-studio";
import { StudioLibrary } from "@/components/PracticeStudio";
import styles from "./studio.module.css";

export const metadata = pageMetadata("Practice Studio", "Apply your knowledge to practical business, website, product and digital-skills projects.", "/studio");

export default function StudioPage() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.kicker}>Practice Studio</p>
          <h1>Turn understanding into capability.</h1>
          <p>Work through a real-world style challenge. Study a principle, prepare a practical brief and review what you have learned before deciding your next step.</p>
          <Link href="#practice-projects" className={styles.lightButton}>Choose a project</Link>
        </div>
        <div className={styles.heroImage} aria-hidden="true">
          <Image src={signatureMedia("creation.webp")} alt="" fill sizes="(max-width: 48rem) 100vw, 45vw" unoptimized />
        </div>
      </header>
      <section id="practice-projects" className={styles.section} aria-labelledby="project-heading">
        <h2 id="project-heading">Choose what to practice.</h2>
        <p>Each project includes a fictional worked scenario, guided tasks, a draft brief and a self-check. Work at your own pace.</p>
        <div className="ej-applied-surface">
          <h3>From a template to your own project.</h3>
          <p>Customize and download your own website, or study the fictional storefront and prepare a project brief.</p>
          <div className="ej-applied-actions"><Link href="/products/business-launch-kit">Build your own business plan</Link><Link href="/templates">Customize a real website template</Link><Link href="/engineering/storefront">Try a working learning example</Link><Link href="/studio/website">Prepare your website brief</Link></div>
        </div>
        <ul className={styles.directory} aria-label="Practice projects">
          {studioProjects.map((project) => (
            <li key={project.id}>
              <Link href={`/studio/${project.id}`} className={styles.projectLink}>
                <p className={styles.projectMeta}>Suggested {project.minutes} min</p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <span className={styles.action}>Open project <span aria-hidden="true">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <StudioLibrary />
      <section className={styles.next}>
        <h2>Build the foundations first.</h2>
        <p>Practice is most useful when it is connected to understanding. Explore the existing structured lessons and technical exercises, or choose a broader starting-point roadmap.</p>
        <div className={styles.controls}><Link href="/journeys" className={styles.primary}>Learning journeys</Link><Link href="/start" className={styles.secondary}>Starting points</Link><Link href="/services" className={styles.secondary}>Professional project services</Link></div>
      </section>
    </main>
  );
}

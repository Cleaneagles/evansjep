import { signatureMedia } from "@/lib/signature-media";
import { EditorialGateway } from "@/components/EditorialGateway";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import { pageMetadata } from "@/lib/metadata";
import { EditorialDistribution } from "@/components/EditorialDistribution";
import Link from "next/link";
import { LearningIndex } from "./learning-index";
import styles from "../intellectual.module.css";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata("Engineering Library", "Technical lessons, practical exercises and systems engineering learning pathways.", "/engineering");
export default function EngineeringLibrary() {
  return (
    <main className={styles.page}>
      <EnvironmentHero compact label="Creation" position="right" title="From principles to possibility." intro="Understanding systems and transforming knowledge into capability." image={signatureMedia("creation.webp", process.env.NEXT_PUBLIC_CREATION_IMAGE_URL)}><a className="environment-action" href="#engineering-lessons">Explore lessons</a></EnvironmentHero>
      <h2 id="engineering-lessons" tabIndex={-1}>Engineering Library</h2>
      <p>
        Practice technical reasoning through principles, worked examples and exercises. These learning
        materials are instructional examples, not founder-attributed publications or verified project
        reports.
      </p>
      <EditorialGateway id="engineering-start" title="Start where you are." destinations={[
        { title: "Learn through a structured journey", description: "Follow a sequence of related concepts and exercises.", href: "/journeys" },
        { title: "Understand software systems", description: "Learn why input, output and constraints matter before implementation.", href: "/engineering/software" },
        { title: "Create a product", description: "Start with a user problem and a measurable outcome.", href: "/engineering/product" },
        { title: "Practice a digital project", description: "Apply technical concepts to an example and prepare a project brief.", href: "/studio/skills" },
        { title: "Continue learning", description: "Return to resources saved on this device.", href: "/my-library" },
      ]} />
      <section className="ej-featured-template" aria-labelledby="featured-template-title">
        <div><h2 id="featured-template-title">Build something useful.</h2><p>Try an interactive online store, inspect how its basket works and download an offline HTML starter.</p></div>
        <Link href="/engineering/storefront">Explore the online store template</Link>
      </section>
      <LearningIndex />
      <EditorialDistribution section="engineering" />
      <Link href="/my-library">My learning progress</Link>
    </main>
  );
}

import { signatureMedia } from "@/lib/signature-media";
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
      <p><Link href="/journeys">Explore structured learning journeys</Link></p>
      <LearningIndex />
      <EditorialDistribution section="engineering" />
      <Link href="/my-library">My learning progress</Link>
    </main>
  );
}

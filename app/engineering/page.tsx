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
      <h1>Engineering Library</h1>
      <p>
        Practice technical reasoning through principles, worked examples and exercises. These learning
        materials are instructional examples, not founder-attributed publications or verified project
        reports.
      </p>
      <LearningIndex />
      <EditorialDistribution section="engineering" />
      <Link href="/my-library">My learning progress</Link>
    </main>
  );
}

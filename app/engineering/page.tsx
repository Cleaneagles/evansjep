import Link from "next/link";
import { LearningIndex } from "./learning-index";
import styles from "../intellectual.module.css";
export const metadata = { title: "Engineering Library", robots: { index: false, follow: false } };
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
      <Link href="/my-library">My learning progress</Link>
    </main>
  );
}

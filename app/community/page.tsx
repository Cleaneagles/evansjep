import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import { workspaceAvailable } from "@/lib/appwrite/server";
import Link from "next/link";
import { forumTopics, communityGuidelines } from "../../lib/forum";
import styles from "../intellectual.module.css";

export const metadata = { title: "The Forum", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function Community() {
  const reviewAvailable = workspaceAvailable();
  return (
    <main className={styles.page}>
      <EnvironmentHero compact
        title="Understanding through exchange."
        intro="The Forum — discussion areas for people who think, learn, create and build."
        image={signatureMedia("understanding.webp", process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL)}
      />
      <section aria-labelledby="participation">
        <h2 id="participation">Participation</h2>
        {reviewAvailable ? (
          <p>
            Isolated member review is configured. Choose a discussion area to view the review
            experience. Contributions require a verified member account and independent moderation.
            This is not a public community launch.
          </p>
        ) : (
          <p>
            Community participation is not yet open. No accounts, posts or private messages are
            collected through the Forum.
          </p>
        )}
      </section>
      <section aria-labelledby="topics">
        <h2 id="topics">Discussion areas</h2>
        <ul className={styles.directory}>
          {forumTopics.map((topic) => (
            <li key={topic.id}>
              <h3>
                <Link href={`/community/${topic.id}`}>{topic.title}</Link>
              </h3>
              <p>{topic.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="guidelines">
        <h2 id="guidelines">Community guidelines</h2>
        <ul>
          {communityGuidelines.map((guideline) => (
            <li key={guideline}>{guideline}</li>
          ))}
        </ul>
      </section>
      <Link href="/collaboration">Explore professional collaboration</Link>
    </main>
  );
}

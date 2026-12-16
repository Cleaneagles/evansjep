import Link from "next/link";
import { notFound } from "next/navigation";
import { forumTopics } from "../../../lib/forum";
import { workspaceAvailable, libraryAvailable } from "@/lib/appwrite/server";
import { ForumWorkspace } from "@/components/MemberWorkspace";
import styles from "../../intellectual.module.css";
type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return forumTopics.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return {
    title: forumTopics.find((topic) => topic.id === id)?.title ?? "Topic not found",
    robots: { index: false, follow: false },
  };
}
export default async function Topic({ params }: Props) {
  const { id } = await params;
  const topic = forumTopics.find((t) => t.id === id);
  if (!topic) notFound();
  return (
    <main className={styles.page}>
      <h1>{topic.title}</h1>
      <p>{topic.description}</p>
      {workspaceAvailable() ? (
        <ForumWorkspace category={id} allowSave={libraryAvailable()} />
      ) : (
        <section>
          <h2>Discussions</h2>
          <p>
            Participation is not yet open. Discussion threads will become available after authentication
            and moderation controls are verified.
          </p>
        </section>
      )}
      <Link href="/community">All discussion areas and guidelines</Link>
    </main>
  );
}

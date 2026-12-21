import Link from "next/link";
import { notFound } from "next/navigation";
import { pathways, findPathway } from "../../../lib/collaboration";
import { workspaceAvailable } from "@/lib/appwrite/server";
import { InquiryWorkspace } from "@/components/MemberWorkspace";
import styles from "../../intellectual.module.css";
type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return pathways.map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const p = findPathway((await params).id);
  return { title: p?.title ?? "Inquiry not found", robots: { index: false, follow: false } };
}
export default async function Inquiry({ params }: Props) {
  const p = findPathway((await params).id);
  if (!p) notFound();
  return (
    <main className={styles.page}>
      <h1>{p.title}</h1>
      <p>{p.description}</p>
      <section>
        <h2>Preparing your inquiry</h2>
        <p>{p.prompt}</p>
        <p>
          Suggested destination: {p.destination}. Routing is subject to human review; no automatic
          forwarding is enabled.
        </p>
        <p>
          Do not include confidential information, credentials, proprietary designs or trade secrets.
          Submission does not create an agreement.
        </p>
        <Link href={`/contact?topic=${p.id}`}>Continue to correspondence</Link>
      </section>
      {workspaceAvailable() ? (
        <InquiryWorkspace pathway={p.id} />
      ) : (
        <p>Member inquiry storage remains disabled pending isolated acceptance.</p>
      )}
      <Link href="/collaboration">All collaboration pathways</Link>
    </main>
  );
}

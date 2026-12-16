import { workspaceAvailable, complimentaryAvailable, currentMember } from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { canModerate, canReviewInquiries } from "@/lib/workspace";
import { ComplimentaryReview } from "@/components/ComplimentaryReview";
import { ReviewWorkspace } from "@/components/MemberWorkspace";
import styles from "../intellectual.module.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Administrative workspace", robots: { index: false, follow: false } };
export default async function Administration() {
  if (!workspaceAvailable())
    return (
      <main className={styles.page}>
        <h1>Administrative workspace</h1>
        <p>
          Administrative review is disabled until the isolated acceptance project and server-controlled
          roles are verified.
        </p>
      </main>
    );
  const user = await currentMember().catch(() => null);
  const actor = isVerifiedMember(user) ? { id: user.$id, verified: true, labels: user.labels } : null;
  return (
    <main className={styles.page}>
      <h1>Administrative workspace</h1>
      {actor && (canModerate(actor) || canReviewInquiries(actor)) ? (
        <>
          <ReviewWorkspace />
          {canReviewInquiries(actor) && complimentaryAvailable() && <ComplimentaryReview />}
        </>
      ) : (
        <p>Verified review authority required.</p>
      )}
    </main>
  );
}

import {
  workspaceAvailable,
  complimentaryAvailable,
  currentMember,
  editorialAvailable,
  libraryAvailable,
} from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { canModerate, canReviewInquiries } from "@/lib/workspace";
import { ComplimentaryReview } from "@/components/ComplimentaryReview";
import { ReviewWorkspace, AuditReview } from "@/components/MemberWorkspace";
import { ClosureReview } from "@/components/AccountLibrary";
import { EditorialWorkspace } from "@/components/EditorialWorkspace";
import { canEdit, canApprove } from "@/lib/editorial-workflow";
import Link from "next/link";
import { commercialReviewAvailable } from "@/lib/commercial-review";
import styles from "../intellectual.module.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Administrative workspace", robots: { index: false, follow: false } };
export default async function Administration() {
  if (!workspaceAvailable() && !editorialAvailable() && !libraryAvailable())
    return (
      <main className={styles.page}>
        <h1>Administrative workspace</h1>
        <p>
          Administrative review is disabled until the isolated acceptance project and server-controlled
          roles are verified.
        </p>
        {commercialReviewAvailable(process.env, process.env.EJ_BUILD_DEPLOYMENT ?? "unclassified") && <p><Link href="/client-workspace">Review the fictional commercial workspace</Link> without live authority or customer records.</p>}
      </main>
    );
  const user = await currentMember().catch(() => null);
  const actor = isVerifiedMember(user) ? { id: user.$id, verified: true, labels: user.labels } : null;
  return (
    <main className={styles.page}>
      <h1>Administrative workspace</h1>
      {actor && (canModerate(actor) || canReviewInquiries(actor) || canEdit(actor)) ? (
        <>
          {workspaceAvailable() && (canModerate(actor) || canReviewInquiries(actor)) && (
            <ReviewWorkspace />
          )}
          {editorialAvailable() && canEdit(actor) && (
            <>
              <EditorialWorkspace admin={canApprove(actor)} />
              <Link href="/editorial-library">Review published reading surface</Link>
            </>
          )}
          {workspaceAvailable() && canReviewInquiries(actor) && <AuditReview />}
          {libraryAvailable() && canReviewInquiries(actor) && <ClosureReview />}
          {canReviewInquiries(actor) && complimentaryAvailable() && <ComplimentaryReview />}
        </>
      ) : (
        <p>Verified review authority required.</p>
      )}
    </main>
  );
}

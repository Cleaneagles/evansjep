import Link from "next/link";
import { commercialJournalConfig } from "@/lib/commercial-access";
import { commercialReviewAvailable } from "@/lib/commercial-review";
import {
  configuredOrigin,
  workspaceAvailable,
  editorialAvailable,
  libraryAvailable,
} from "@/lib/appwrite/server";
import styles from "../intellectual.module.css";
import { MemberReview } from "./member-review";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Member account",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function AccountPage() {
  return (
    <main className={styles.page}>
      <h1>Member account</h1>
      {configuredOrigin() ? <MemberReview /> : (
        <section aria-labelledby="account-availability">
          <h2 id="account-availability">Account availability</h2>
          <p>Member account services are not available yet.</p>
          <p>Public lessons and device-local learning tools remain available without an account.</p>
          <Link href="/engineering">Explore the Engineering Library</Link>
        </section>
      )}
      {commercialJournalConfig(process.env) && <p>Staff must sign in with an enrolled authenticator within the last 30 minutes.{" "}<Link href="/account/commercial" prefetch={false}>Open assigned commercial review</Link></p>}
      {commercialReviewAvailable(process.env) && <section aria-labelledby="client-review-link"><h2 id="client-review-link">Project workspace review</h2><p>Walk through fictional projects and proposal reviews without a live account.</p><Link href="/client-workspace">Explore the project workspace</Link></section>}
      <p>
        <Link href="/my-library">Return to My Library</Link>
        {(workspaceAvailable() || editorialAvailable() || libraryAvailable()) && (
          <>
            {" "}
            · <Link href="/administration">Administrative review</Link>
          </>
        )}
      </p>
    </main>
  );
}

import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import { workspaceAvailable, libraryAvailable, memberExportAvailable } from "@/lib/appwrite/server";
import { ParticipationHistory } from "@/components/MemberWorkspace";
import { MemberDataExport } from "@/components/MemberDataExport";
import { AccountLibrary } from "@/components/AccountLibrary";
import { MemberEntitlements } from "@/components/ComplimentaryReview";
import Link from "next/link";
import { StudioLibrary } from "@/components/PracticeStudio";
import { RoadmapLibrary } from "@/components/RoadmapPlanner";
import { LibraryWorkspace } from "../../components/LocalLibrary";
import styles from "../intellectual.module.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "My Library", robots: { index: false, follow: false } };
export default function Library() {
  return (
    <main className={styles.page}>
      <EnvironmentHero compact label="My Library" position="center" title="Knowledge in continuous development." intro="Your saved resources and learning progress on this device." image={signatureMedia("library.webp", process.env.NEXT_PUBLIC_LIBRARY_IMAGE_URL)} />
      <RoadmapLibrary />
      <StudioLibrary />
      <LibraryWorkspace />
      {libraryAvailable() && <AccountLibrary />}
      {memberExportAvailable() && <MemberDataExport />}
      <section>
        <h2>Explore and learn</h2>
        <ul className={styles.directory}>
          <li>
            <h3><Link href="/discover">Discover public knowledge</Link></h3>
            <p>Find engineering lessons, approved publications and Scripture reading references.</p>
          </li>
          <li>
            <h3>
              <Link href="/books">Books and publications</Link>
            </h3>
            <p>Browse approved editions.</p>
          </li>
          <li>
            <h3>
              <Link href="/engineering">Engineering Library</Link>
            </h3>
            <p>Study technical concepts and exercises.</p>
          </li>
          <li>
            <h3>
              <Link href="/divine-architecture">The Divine Architecture</Link>
            </h3>
            <p>Explore the Scripture reading framework.</p>
          </li>
          <li>
            <h3>
              <Link href="/community">Forum</Link>
            </h3>
            <p>Explore community guidelines.</p>
          </li>
        </ul>
      </section>
      <section>
        <h2>Member library</h2>
        {workspaceAvailable() && (
          <>
            <MemberEntitlements />
            <ParticipationHistory />
          </>
        )}
        <p>
          Account-based access, protected downloads, personal history and collaboration records remain
          disabled until live account ownership is independently verified.
        </p>
        <Link href="/account">Account settings</Link>
      </section>
    </main>
  );
}

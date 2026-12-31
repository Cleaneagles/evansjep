import Link from "next/link";
import { MarketingLaunchBuilder } from "@/components/MarketingLaunchBuilder";
import { pageMetadata } from "@/lib/metadata";
import styles from "../products.module.css";

export const metadata = pageMetadata("Digital Marketing & Content Launch Kit", "Plan a genuine campaign, create content schedules and tracking links, record actual spend and performance, and export offline campaign files.", "/products/marketing-launch-kit");

export default function MarketingLaunchKitPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <Link href="/products" className={styles.textLink}>All launch kits</Link>
        <p className={styles.eyebrow}>Digital Marketing &amp; Content Launch Kit · Free starter</p>
        <h1>Make your campaign purposeful and measurable.</h1>
        <p>Plan the message and the audience, build a working publishing schedule and measure real results from your own records. Take the actual files with you.</p>
        <a className={styles.primary} href="#marketing-brief">Start your campaign</a>
      </header>
      <MarketingLaunchBuilder />
    </main>
  );
}

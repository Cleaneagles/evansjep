import Link from "next/link";
import { BusinessLaunchBuilder } from "@/components/BusinessLaunchBuilder";
import { pageMetadata } from "@/lib/metadata";
import styles from "../products.module.css";

export const metadata = pageMetadata("Business Launch Kit", "Create a working business plan, calculate three financial scenarios, track launch preparation and download reusable planning files.", "/products/business-launch-kit");

export default function BusinessLaunchKitPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <Link href="/products" className={styles.textLink}>All launch kits</Link>
        <p className={styles.eyebrow}>Business Launch Kit · Free starter</p>
        <h1>Give your business idea a practical foundation.</h1>
        <p>Define the offer, work through your own numbers and plan a small test. Take your business plan, financial scenarios and launch preparation record with you.</p>
        <a className={styles.primary} href="#business-plan">Start your business plan</a>
      </header>
      <BusinessLaunchBuilder />
    </main>
  );
}

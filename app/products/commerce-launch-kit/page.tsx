import Link from "next/link";
import { CommerceLaunchBuilder } from "@/components/CommerceLaunchBuilder";
import { pageMetadata } from "@/lib/metadata";
import styles from "../products.module.css";

export const metadata = pageMetadata("Digital Commerce Launch Kit", "Build a working product catalogue and offline storefront, calculate private inventory costs and prepare order requests using your own products.", "/products/commerce-launch-kit");

export default function CommerceLaunchKitPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <Link href="/products" className={styles.textLink}>All launch kits</Link>
        <p className={styles.eyebrow}>Digital Commerce Launch Kit · Free starter</p>
        <h1>Build a store you can actually use.</h1>
        <p>Turn your products into a responsive storefront with real basket calculations. Understand inventory costs privately, export your own site and take order requests independently.</p>
        <a className={styles.primary} href="#commerce-store">Start your store</a>
      </header>
      <CommerceLaunchBuilder />
    </main>
  );
}

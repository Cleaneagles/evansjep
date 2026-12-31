import Link from "next/link";
import { LaunchPackageBuilder } from "@/components/LaunchPackageBuilder";
import { pageMetadata } from "@/lib/metadata";
import styles from "../products.module.css";

export const metadata = pageMetadata("Launch packages", "Explore coordinated business, identity, website and commerce project scopes, review proposed deliverables and prepare a quotation enquiry.", "/products/launch-packages");

export default function LaunchPackagesPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <Link href="/products" className={styles.textLink}>All digital products</Link>
        <p className={styles.eyebrow}>Professional launch packages</p>
        <h1>Bring the pieces of your launch together.</h1>
        <p>Go beyond individual templates. Explore coordinated project scopes for your business, identity, website and launch campaign, with an enquiry for a tailored quotation.</p>
        <a className={styles.primary} href="#package-selection">Compare packages</a>
      </header>
      <LaunchPackageBuilder />
      <section className={styles.support}>
        <h2>Prefer to build independently?</h2>
        <p>All five free starter tools remain available. Use them before requesting a quotation, or complete your project yourself.</p>
        <Link className={styles.primary} href="/products#products-heading">Explore the free launch kits</Link>
      </section>
    </main>
  );
}

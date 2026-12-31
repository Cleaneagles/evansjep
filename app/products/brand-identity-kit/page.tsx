import Link from "next/link";
import { BrandIdentityBuilder } from "@/components/BrandIdentityBuilder";
import { pageMetadata } from "@/lib/metadata";
import styles from "../products.module.css";

export const metadata = pageMetadata("Brand Identity Launch Kit", "Create your own working positioning brief, visual identity, editable SVG and PNG brand assets, design tokens and offline brand guidelines.", "/products/brand-identity-kit");

export default function BrandIdentityKitPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <Link href="/products" className={styles.textLink}>All launch kits</Link>
        <p className={styles.eyebrow}>Brand Identity Launch Kit · Free starter</p>
        <h1>Give your idea a coherent identity.</h1>
        <p>Define what your brand stands for. Develop a practical visual system, test its colours, and take real, editable artwork and guidelines with you.</p>
        <a className={styles.primary} href="#brand-identity">Start your brand identity</a>
      </header>
      <BrandIdentityBuilder />
    </main>
  );
}

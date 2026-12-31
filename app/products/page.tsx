import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import styles from "./products.module.css";

export const metadata = pageMetadata("Digital products and launch kits", "Practical original tools to help you plan a business and create a website you own.", "/products");

export default function ProductsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Digital products</p>
        <h1>Build something you can put to work.</h1>
        <p>Start with a practical tool for a real project. Customize with your own inputs, download the actual files, and decide whether to continue independently or request professional support.</p>
      </header>
      <section className={styles.section} aria-labelledby="products-heading">
        <h2 id="products-heading">Launch kits</h2>
        <div className={styles.catalogue}>
          <article className={styles.card}>
            <p className={styles.eyebrow}>Website Launch Kit · Free starter</p>
            <h3>Create a website you own.</h3>
            <p>Choose a service-business, creative-portfolio or organization template. Personalize it and download a real, self-contained HTML/CSS website.</p>
            <ul><li>Three original responsive designs</li><li>Live customization and local project file</li><li>Complete source and launch guide</li></ul>
            <Link className={styles.primary} href="/templates">Open Website Launch Kit</Link>
          </article>
          <article className={styles.card}>
            <p className={styles.eyebrow}>Business Launch Kit · Free starter</p>
            <h3>Turn an idea into a working plan.</h3>
            <p>Define your audience, offer and validation test. Compare your own sales and cost assumptions, calculate break-even and cash flow, then take the files with you.</p>
            <ul><li>Editable business plan and evidence record</li><li>Three financial scenarios and 12-month cash flows</li><li>Launch checklist and spreadsheet-ready CSVs</li></ul>
            <Link className={styles.primary} href="/products/business-launch-kit">Open Business Launch Kit</Link>
          </article>
        </div>
      </section>
      <section className={styles.support} aria-labelledby="product-support">
        <h2 id="product-support">Go further with a defined brief.</h2>
        <p>Use a kit independently first. If you need additional design, engineering or business development, explore available professional service enquiries. No payment or automatic engagement is created by using a kit.</p>
        <Link className={styles.primary} href="/services">Explore professional services</Link>
      </section>
    </main>
  );
}

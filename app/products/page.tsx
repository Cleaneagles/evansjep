import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import styles from "./products.module.css";

export const metadata = pageMetadata("Digital products and launch kits", "Practical original tools to shape a brand, plan a business, create a website, launch a catalogue and plan measurable campaigns.", "/products");

export default function ProductsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Digital products</p>
        <h1>Build something you can put to work.</h1>
        <p>Start with a practical tool for a real project. Customize with your own inputs, download the actual files, and decide whether to continue independently or request professional support.</p>
      </header>
      <section className={styles.support} aria-labelledby="launch-package-heading">
        <h2 id="launch-package-heading">A coordinated launch, shaped around your project.</h2>
        <p>If you need more than independent tools, compare three proposed professional launch packages and prepare a brief for a scoped quotation.</p>
        <Link className={styles.primary} href="/products/launch-packages">Compare professional launch packages</Link>
      </section>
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
          <article className={styles.card}>
            <p className={styles.eyebrow}>Digital Commerce Launch Kit · Free starter</p>
            <h3>Put your products in a working storefront.</h3>
            <p>Create a catalogue with your own products, prices and inventory. Test a usable basket, understand costs privately, and publish your own independent store when ready.</p>
            <ul><li>Responsive catalogue and stock-capped basket</li><li>Private inventory, contribution and margin calculations</li><li>Offline storefront and order-request workflow</li></ul>
            <Link className={styles.primary} href="/products/commerce-launch-kit">Open Digital Commerce Launch Kit</Link>
          </article>
          <article className={styles.card}>
            <p className={styles.eyebrow}>Brand Identity Launch Kit · Free starter</p>
            <h3>Make your identity consistent.</h3>
            <p>Define your audience and promise, choose a visual system and generate usable brand artwork from your own identity details.</p>
            <ul><li>Editable SVG logos, avatar, favicon and social card</li><li>Contrast-tested colour and typography tokens</li><li>Private positioning brief, offline guidelines and PNG downloads</li></ul>
            <Link className={styles.primary} href="/products/brand-identity-kit">Open Brand Identity Launch Kit</Link>
          </article>
          <article className={styles.card}>
            <p className={styles.eyebrow}>Digital Marketing &amp; Content Launch Kit · Free starter</p>
            <h3>Turn your message into a measurable campaign.</h3>
            <p>Build a campaign brief and editable content calendar, write your posts, generate tracking links and record results from your own channels.</p>
            <ul><li>14 editable content slots and tracking-link builder</li><li>Budget, cost, conversion and revenue-per-ad-spend calculations</li><li>Importable calendar and offline campaign files</li></ul>
            <Link className={styles.primary} href="/products/marketing-launch-kit">Open Digital Marketing &amp; Content Launch Kit</Link>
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

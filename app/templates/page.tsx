import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { createWebsiteDraft, renderWebsite, websiteTemplates } from "@/lib/website-kit";
import styles from "./templates.module.css";

export const metadata = pageMetadata("Website Launch Kit", "Customize and download complete responsive website starters, project briefs and launch instructions.", "/templates");

export default function TemplateCatalogue() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <Link href="/products" className={styles.textLink}>All launch kits</Link>
        <p className={styles.eyebrow}>Website Launch Kit</p>
        <h1>Build a website that belongs to you.</h1>
        <p>Choose an original design, add your content and download the working website. Start with a free, self-contained HTML and CSS package that you can open offline, edit and host independently.</p>
        <a href="#template-collection" className={styles.primary}>Explore the templates</a>
      </header>
      <section id="template-collection" className={styles.section} aria-labelledby="collection-title">
        <h2 id="collection-title">Website templates</h2>
        <div className={styles.catalogue}>
          {websiteTemplates.map((template) => (
            <article key={template.id} className={styles.card}>
              <div className={styles.thumbnail}>
                <iframe title={`${template.name} starter preview`} aria-hidden="true" tabIndex={-1} sandbox="" srcDoc={renderWebsite(template, createWebsiteDraft(template))} />
              </div>
              <div className={styles.cardContent}>
                <p className={styles.eyebrow}>{template.category} · Free starter</p>
                <h3>{template.name}</h3>
                <p>{template.description}</p>
                <Link className={styles.primary} href={`/templates/${template.id}`}>Customize {template.name}</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.launchGuide} aria-labelledby="how-template">
        <div>
          <h2 id="how-template">From a starting point to an owned website.</h2>
          <p>Preview what you are building, personalize the design, and download the source and launch documentation. The starter is not a hosted application builder and includes no checkout, database or visitor tracking.</p>
        </div>
        <ol>
          <li><strong>Customize:</strong> change the brand, content, colour palette and optional image.</li>
          <li><strong>Download:</strong> extract the complete website package and open index.html.</li>
          <li><strong>Launch:</strong> replace generic copy, test real devices and use the guide to deploy through your chosen host.</li>
        </ol>
        <Link className={styles.secondary} href="/services/websites">Explore professional website services</Link>
      </section>
    </main>
  );
}

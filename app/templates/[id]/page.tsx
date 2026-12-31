import Link from "next/link";
import { notFound } from "next/navigation";
import { WebsiteTemplateBuilder } from "@/components/WebsiteTemplateBuilder";
import { pageMetadata } from "@/lib/metadata";
import { findWebsiteTemplate, websiteTemplates } from "@/lib/website-kit";
import styles from "../templates.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return websiteTemplates.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const template = findWebsiteTemplate((await params).id);
  if (!template) notFound();
  return pageMetadata(`${template.name} website template`, template.description, `/templates/${template.id}`);
}

export default async function WebsiteTemplatePage({ params }: Props) {
  const template = findWebsiteTemplate((await params).id);
  if (!template) notFound();
  return (
    <main className={styles.page}>
      <header className={styles.detailIntro}>
        <Link href="/templates" className={styles.textLink}>All website templates</Link>
        <p className={styles.eyebrow}>{template.category} · Free starter</p>
        <h1>{template.name}</h1>
        <p>{template.description} Edit the starter below. The preview and downloaded website share the same original source generator.</p>
      </header>
      <WebsiteTemplateBuilder key={template.id} template={template} />
      <section className={styles.launchGuide} aria-labelledby="launch-title">
        <div>
          <h2 id="launch-title">Before you publish.</h2>
          <p>Confirm your content, contact address and image rights, then test the downloaded website across devices. Use your own hosting and domain; no deployment is performed by the kit.</p>
        </div>
        <ol>
          <li>Extract your ZIP and open index.html in a browser.</li>
          <li>Use project.json to restore the editor or edit the HTML and CSS directly.</li>
          <li>Follow README.md for independent hosting and launch verification.</li>
        </ol>
        <Link href="/studio/website" className={styles.secondary}>Prepare a more detailed project brief</Link>
      </section>
    </main>
  );
}

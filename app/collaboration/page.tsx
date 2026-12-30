import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import Link from "next/link";
import { pathways } from "../../lib/collaboration";
import { workspaceAvailable } from "@/lib/appwrite/server";
import styles from "../intellectual.module.css";

export const metadata = {
  title: "Ideas & Collaboration",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function CollaborationPage() {
  const available = workspaceAvailable();
  return (
    <main className={styles.page}>
      <EnvironmentHero
        title="Creating together."
        intro="Explore opportunities for intellectual exchange and purposeful creation."
        image={signatureMedia("enterprise.webp", process.env.NEXT_PUBLIC_ENTERPRISE_IMAGE_URL)}
      />
      <section aria-labelledby="collaboration-pathways">
        <h2 id="collaboration-pathways">Choose a collaboration pathway</h2>
        <ul className={styles.directory}>
          {pathways.map((pathway) => (
            <li key={pathway.id}>
              <h3><Link href={`/collaboration/${pathway.id}`}>{pathway.title}</Link></h3>
              <p>{pathway.description}</p>
              <p>Suggested destination: {pathway.destination}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="collaboration-services">
        <h2 id="collaboration-services">Seeking professional project development?</h2>
        <p>For a website, digital product, commercial concept or organizational development project, explore the service scopes and prepare a structured enquiry for human review.</p>
        <Link href="/services">Explore professional services</Link>
      </section>
      <section aria-labelledby="collaboration-practice">
        <h2 id="collaboration-practice">Prepare before you enquire.</h2>
        <p>Use a self-guided practice project to organize your idea, business or website requirements. Briefs are generated privately on your device and are not automatically submitted.</p>
        <Link href="/studio">Explore Practice Studio</Link>
      </section>
      <section aria-labelledby="collaboration-boundaries">
        <h2 id="collaboration-boundaries">Before making an inquiry</h2>
        <p>
          Evans Jep and PECTRAN are distinct identities. Suggested destinations are not automatic
          forwarding or commitments to institutional participation.
        </p>
        <p>
          Do not send confidential information or trade secrets. An inquiry does not establish a
          partnership or confidentiality agreement.
        </p>
        <p>
          {available
            ? "Isolated member inquiry review is configured. Sign-in and review requirements apply."
            : "Member inquiry storage remains disabled pending isolated acceptance."}
        </p>
        <Link href="/contact">Professional correspondence</Link>
      </section>
    </main>
  );
}

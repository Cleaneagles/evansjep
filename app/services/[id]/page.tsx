import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceEnquiry } from "@/components/ServiceEnquiry";
import { pageMetadata } from "@/lib/metadata";
import { findProfessionalService, professionalServices } from "@/lib/professional-services";
import { contactClient } from "@/lib/supabase";
import styles from "../../studio/studio.module.css";
import serviceStyles from "../services.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return professionalServices.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const service = findProfessionalService((await params).id);
  if (!service) notFound();
  return pageMetadata(service.title, service.description, `/services/${service.id}`);
}

export default async function ServiceDetail({ params }: Props) {
  const service = findProfessionalService((await params).id);
  if (!service) notFound();
  const correspondenceAvailable = Boolean(contactClient());
  return (
    <main className={styles.page}>
      <header className={styles.opening}>
        <Link className={styles.back} href="/services">All professional services</Link>
        <h1>{service.title}</h1>
        <p>{service.description}</p>
        <Link href="#project-enquiry" className={styles.primary}>Prepare a project enquiry</Link>
        {!correspondenceAvailable && <p>Enquiry submission is not available on this deployment. You can still prepare and download a private brief.</p>}
      </header>
      <section className={styles.outcome} aria-labelledby="service-outcome">
        <h2 id="service-outcome">Who this is for</h2>
        <p>{service.audiences}</p>
      </section>
      <section className={styles.section} aria-labelledby="service-deliverables">
        <h2 id="service-deliverables">What we can explore.</h2>
        <p>Potential outcomes to discuss and scope. These are not guaranteed deliverables or a commitment to availability.</p>
        <ul className={serviceStyles.outcomes}>
          {service.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
        </ul>
      </section>
      <section className={styles.scenario} aria-labelledby="service-boundaries">
        <h2 id="service-boundaries">Scope boundaries</h2>
        <p>{service.boundaries}</p>
      </section>
      <ServiceEnquiry key={service.id} service={service} correspondenceAvailable={correspondenceAvailable} />
      <section className={styles.next} aria-labelledby="service-prepare">
        <h2 id="service-prepare">Prepare before you commit.</h2>
        <p>Use these free planning resources to explore your requirements independently. A request does not establish a partnership, booking or automatic referral to PECTRAN.</p>
        <ul className={styles.resources}>
          {service.preparation.map((resource) => <li key={resource.href}><Link href={resource.href}>{resource.title}</Link></li>)}
        </ul>
        <Link href="/services#engagement-process" className={styles.secondary}>Review the proposed engagement process</Link>
        <Link href="/services" className={styles.secondary}>Explore other services</Link>
      </section>
    </main>
  );
}

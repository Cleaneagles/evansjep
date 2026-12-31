import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceEnquiry } from "@/components/ServiceEnquiry";
import { pageMetadata } from "@/lib/metadata";
import { findProfessionalService, professionalServices } from "@/lib/professional-services";
import { contactClient } from "@/lib/supabase";
import styles from "../../studio/studio.module.css";
import serviceStyles from "../services.module.css";

const appliedExamples: Readonly<Record<string, { title: string; description: string; href: string; action: string }>> = {
  websites: { title: "Start from a real requirement.", description: "Work through a fictional website project and learn how audience needs become a project brief.", href: "/studio/website", action: "Try the website project" },
  commerce: { title: "See the purchase journey before you scope it.", description: "Try a fictional storefront with a working basket and inspect the boundary between a demo and a real commerce system.", href: "/engineering/storefront", action: "Open the storefront demonstration" },
  products: { title: "Prove the outcome before building.", description: "Review a fictional product brief and assess the evidence, minimum scope and observable outcome.", href: "/engineering/product", action: "Try the product brief exercise" },
};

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
  const example = appliedExamples[service.id];
  return (
    <main className={styles.page}>
      <header className={styles.opening}>
        <Link className={styles.back} href="/services">All professional services</Link>
        <h1>{service.title}</h1>
        <p>{service.description}</p>
        <Link href="#project-enquiry" className={styles.primary}>Prepare a project enquiry</Link>
        {service.id === "websites" && <p><Link href="/templates">Build independently with a free website starter</Link></p>}
        {(service.id === "business" || service.id === "commerce") && <p><Link href="/products/business-launch-kit">Prepare a working business plan and financial model</Link></p>}
        {service.id === "commerce" && <p><Link href="/products/commerce-launch-kit">Build your own working storefront with the Digital Commerce Launch Kit</Link></p>}
        {(service.id === "websites" || service.id === "business") && <p><Link href="/products/brand-identity-kit">Prepare your visual identity and brand guidelines</Link></p>}
        {(service.id === "business" || service.id === "commerce") && <p><Link href="/products/marketing-launch-kit">Plan a measurable marketing campaign</Link></p>}
        {!correspondenceAvailable && <p>The website form is unavailable. You can still prepare a private brief and send it yourself using the official email on the contact page.</p>}
      </header>
      {example && <section className="ej-service-proof" aria-labelledby="service-proof-title">
        <h2 id="service-proof-title">{example.title}</h2>
        <p>{example.description} This is a learning example, not a completed client engagement.</p>
        <Link href={example.href}>{example.action} <span aria-hidden="true">→</span></Link>
      </section>}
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

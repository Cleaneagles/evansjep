import Image from "next/image";
import Link from "next/link";
import { commercialReviewAvailable } from "@/lib/commercial-review";
import { pageMetadata } from "@/lib/metadata";
import { deliveryStages, professionalServices } from "@/lib/professional-services";
import { signatureMedia } from "@/lib/signature-media";
import styles from "../studio/studio.module.css";
import serviceStyles from "./services.module.css";

export const metadata = pageMetadata("Professional Services", "Explore project development, website and digital product services, business and idea guidance, and organizational digital development.", "/services");

export default function ServicesPage() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.kicker}>Professional services</p>
          <h1>Build with clarity and purpose.</h1>
          <p>Whether you have an emerging idea, an existing business or an organization with a digital challenge, begin with a clear outcome and a considered project scope.</p>
          <Link href="#service-catalogue" className={styles.lightButton}>Find your service</Link>
        </div>
        <div className={styles.heroImage} aria-hidden="true">
          <Image src={signatureMedia("enterprise.webp")} alt="" fill sizes="(max-width: 48rem) 100vw, 45vw" unoptimized />
        </div>
      </header>
      <section id="service-catalogue" className={styles.section} aria-labelledby="service-catalogue-heading">
        <h2 id="service-catalogue-heading">What can we develop together?</h2>
        <p>Explore the scopes available for initial discussion. Engagement, pricing and delivery depend on a reviewed proposal and mutual agreement.</p>
        <ul className={styles.directory} aria-label="Professional service catalogue">
          {professionalServices.map((service) => (
            <li key={service.id}>
              <Link href={`/services/${service.id}`} className={styles.projectLink}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className={styles.action}>Explore service <span aria-hidden="true">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.outcome} aria-labelledby="launch-packages">
        <h2 id="launch-packages">Planning a complete launch?</h2>
        <p>Compare proposed packages for a business blueprint, professional presence or commerce launch. Prepare a coordinated scope and quotation enquiry.</p>
        <Link className={styles.primary} href="/products/launch-packages">Compare professional launch packages</Link>
      </section>
      <section className={styles.section} aria-labelledby="engagement-process">
        <h2 id="engagement-process">How project engagement works.</h2>
        <p>A proposed process for consideration, not an indication that a project has been accepted or scheduled.</p>
        <ol className={serviceStyles.process}>
          {deliveryStages.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.detail}</p><div className={serviceStyles.evidence}><strong>Expected output</strong><span>{step.evidence}</span></div></li>)}
        </ol>
      </section>
      {commercialReviewAvailable(process.env, process.env.EJ_BUILD_DEPLOYMENT ?? "unclassified") && <section className={styles.outcome} aria-labelledby="service-workspace"><h2 id="service-workspace">A clearer way to manage your project.</h2><p>Explore the illustrative client and founder project experience, from enquiry and proposal review to milestones and handover. This is a fictional interactive review, not a live account or booking.</p><Link href="/client-workspace" className={styles.primary}>Explore the project workspace</Link></section>}
      <section className={styles.next} aria-labelledby="service-unsure">
        <h2 id="service-unsure">Not ready to enquire?</h2>
        <p>Explore a starting-point roadmap or work through a practice project first. General research, publishing and institutional collaboration remain separate from service enquiries.</p>
        <div className={styles.controls}>
          <Link href="/start" className={styles.primary}>Find your starting point</Link>
          <Link href="/collaboration" className={styles.secondary}>Ideas &amp; collaboration</Link>
        </div>
      </section>
    </main>
  );
}

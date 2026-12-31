import { signatureMedia } from "@/lib/signature-media";
import Link from "next/link";
import { findPathway } from "@/lib/collaboration";
import { ContactForm } from "@/components/ContactForm";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { publicContact } from "@/lib/public-contact";
import { contactClient } from "@/lib/supabase";

export const metadata = pageMetadata(
  "Contact",
  "Professional correspondence with Evans Jep.",
  "/contact",
);
export const dynamic = "force-dynamic";

export default async function Contact({searchParams}: {searchParams: Promise<{topic?: string | string[]}>}) {
  const {topic} = await searchParams;
  const pathway = typeof topic === "string" ? findPathway(topic) : undefined;
  const available = Boolean(contactClient());
  return (
    <Editorial
      title="Contact"
      environment={{ title: "Begin a conversation.", image: signatureMedia("purpose-secondary.webp", process.env.NEXT_PUBLIC_CONTACT_IMAGE_URL) }}
      intro="Professional correspondence, project enquiries and collaboration."
    >
      <section aria-labelledby="official-correspondence">
        <h2 id="official-correspondence">Email Evans Jep</h2>
        <p>For professional enquiries, collaborations and project discussions, contact the official business mailbox.</p>
        <p><a className="text-link" href={publicContact.href}>{publicContact.email}</a></p>
        <p>This link opens your email application. You decide whether to send the message. Please avoid credentials and confidential information.</p>
        {!available && <p>The website contact form is currently unavailable. You can still contact Evans Jep by email.</p>}
      </section>
      {pathway && <section><h2>{pathway.title}</h2><p>{pathway.prompt}</p><p>Do not submit confidential information or trade secrets.</p></section>}
      <section>
        <h2>Project or service enquiry?</h2>
        <p>Explore service scopes and prepare a non-confidential project draft before sharing it through the correspondence channel.</p>
        <p><Link href="/services">Explore professional services</Link></p>
        <p><Link href="/products/launch-packages">Prepare a launch package quotation enquiry</Link></p>
      </section>
      {available && <ContactForm initialMessage={pathway ? `Inquiry: ${pathway.title}\n\n` : ""} />}
      <Link className="text-link" href="/privacy">
        How contact information is handled
      </Link>
    </Editorial>
  );
}

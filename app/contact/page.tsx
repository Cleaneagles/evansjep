import { signatureMedia } from "@/lib/signature-media";
import Link from "next/link";
import { findPathway } from "@/lib/collaboration";
import { ContactForm } from "@/components/ContactForm";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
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
      environment={{ title: "Begin a conversation.", image: signatureMedia("purpose-secondary.webp", process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL) }}
      intro={
        available
          ? "Professional correspondence and inquiries."
          : "The contact form is currently unavailable."
      }
    >
      {pathway && <section><h2>{pathway.title}</h2><p>{pathway.prompt}</p><p>Do not submit confidential information or trade secrets.</p></section>}
      {available && <ContactForm initialMessage={pathway ? `Inquiry: ${pathway.title}\n\n` : ""} />}
      <Link className="text-link" href="/privacy">
        How contact information is handled
      </Link>
    </Editorial>
  );
}

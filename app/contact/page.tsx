import Link from "next/link";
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

export default function Contact() {
  const available = Boolean(contactClient());
  return (
    <Editorial
      title="Contact"
      intro={
        available
          ? "Professional correspondence and inquiries."
          : "The contact form is currently unavailable."
      }
    >
      {available && <ContactForm />}
      <Link className="text-link" href="/privacy">
        How contact information is handled
      </Link>
    </Editorial>
  );
}

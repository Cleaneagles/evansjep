import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Biography & Media",
  "Public identity and editorial enquiries for Evans Jep.",
  "/media",
);

export default function Media() {
  return (
    <Editorial title="Biography & Media" intro="Public identity and editorial enquiries.">
      <section className="reading reading-section" aria-labelledby="media-biography">
        <h2 id="media-biography">Biography</h2>
        <p>
          {identity.name} — {identity.positioning} {identity.mission}
        </p>
        <p>
          This platform brings together intellectual inquiry, engineering, research, technology
          development and enterprise creation as expressions of purposeful building.
        </p>
        <p>
          {identity.signature} {identity.foundation}
        </p>
        <Link className="text-link" href="/about">
          Read the biography
        </Link>
      </section>
      <section className="reading reading-section" aria-labelledby="media-enquiries">
        <h2 id="media-enquiries">Editorial enquiries</h2>
        <p>See the Contact page for the current correspondence options.</p>
        <Link className="text-link" href="/contact">
          Contact
        </Link>
      </section>
    </Editorial>
  );
}

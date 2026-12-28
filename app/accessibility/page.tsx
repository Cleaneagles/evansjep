import { Editorial } from "@/components/Editorial";
import Link from "next/link";
import { MotionPreferenceControl } from "@/components/MotionPreference";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Accessibility",
  "Accessibility features and contact information for this site.",
  "/accessibility",
);

export default function Accessibility() {
  return (
    <Editorial
      title="Accessibility"
      intro="The site is designed for keyboard navigation, readable text and responsive layouts."
    >
      <div className="reading">
        <section id="display-preferences" aria-labelledby="display-preferences-heading">
          <h2 id="display-preferences-heading">Display preferences</h2>
          <p>Choose whether optional architectural background video plays. System preference respects reduced-motion and data-saving settings.</p>
          <MotionPreferenceControl />
        </section>
        <p>
          Use the skip link at the top of any page to reach its main content. On small screens, open the
          primary navigation with the Menu button.
        </p>
        <p>
          See <Link href="/contact">Contact</Link> for correspondence availability.
        </p>
      </div>
    </Editorial>
  );
}

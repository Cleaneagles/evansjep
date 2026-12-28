import { Editorial } from "@/components/Editorial";
import Link from "next/link";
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
        <p>
          Use the skip link at the top of any page to reach its main content. On small screens, open the
          primary navigation with the Menu button.
        </p>
        <p>To stop background video and photographic transitions, choose Off under Background motion in <a href="#display-preferences">display preferences</a> at the bottom of any page. System follows your device motion and data-saving preferences.</p>
        <p>
          See <Link href="/contact">Contact</Link> for correspondence availability.
        </p>
      </div>
    </Editorial>
  );
}

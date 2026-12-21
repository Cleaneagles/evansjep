import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { signatureMedia } from "@/lib/signature-media";

export const metadata = pageMetadata("Founder's Office", "Strategic direction, enterprise development and professional engagement.", "/founder");

const areas = [
  { title: "Strategic direction", description: "Explore current areas of inquiry and development, with an emphasis on long-term value.", href: "/focus", action: "Current focus" },
  { title: "Enterprise ecosystem", description: "Explore the independent institutional direction of PECTRAN.", href: "/enterprise", action: "Explore enterprise ecosystem" },
  { title: "Impact & Legacy", description: "Long-term aspirations and documented contributions.", href: "/impact", action: "Explore impact and legacy" },
  { title: "Leadership philosophy", description: "Explore the personal principles that inform decisions and responsibility.", href: "/principles", action: "Read the principles" },
  { title: "Research and intellectual life", description: "Explore public knowledge, instructional research inquiries and approved publications.", href: "/archive", action: "Knowledge archive" },
  { title: "Partnerships and collaboration", description: "Explore opportunities for professional exchange and shared inquiry.", href: "/collaboration", action: "Explore collaboration" },
];

export default function FounderOffice() {
  return (
    <Editorial title="Founder's Office" intro="Strategic direction, enterprise development and purposeful collaboration." environment={{ title: "Building for the long term.", image: signatureMedia("enterprise.webp", process.env.NEXT_PUBLIC_FOUNDER_IMAGE_URL || process.env.NEXT_PUBLIC_ENTERPRISE_IMAGE_URL), action: { href: "#founder-direction", label: "Explore the direction" } }}>
      <section className="reading reading-section" aria-labelledby="founder-direction">
        <h2 id="founder-direction" tabIndex={-1}>Direction and responsibility</h2>
        <p>The Founder's Office connects personal strategic interests with enterprise development and professional engagement. Independent institutions retain their own identity and governance.</p>
        <ul className="editorial-list">
          {areas.map(area => <li key={area.href}><h3>{area.title}</h3><p>{area.description}</p><Link className="text-link" href={area.href}>{area.action}</Link></li>)}
        </ul>
        <h2>Global outlook</h2>
        <p>Long-term aspirations include learning across disciplines and exploring opportunities for collaboration beyond geographic boundaries. This is a statement of direction, not a claim of international operations or established partnerships.</p>
        <h2>Professional engagement</h2>
        <p>Use the existing collaboration and contact destinations to review available engagement channels.</p>
        <Link className="text-link" href="/contact">Contact information</Link>
      </section>
    </Editorial>
  );
}

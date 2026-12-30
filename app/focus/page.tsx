import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import Link from "next/link";
import { FocusPolicyPreview } from "@/components/FocusPolicyPreview";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Focus",
  "Areas of inquiry and development across engineering, knowledge and purposeful creation.",
  "/focus",
);

const areas = [
  { title: "Applied intelligence", description: "Explore agent authorization, execution policy and evaluation through interactive learning.", href: "/engineering/agents", action: "Explore the agentic systems laboratory" },
  { title: "Systems architecture", description: "Study system boundaries, dependencies and engineering trade-offs.", href: "/engineering/architecture", action: "Study systems architecture" },
  { title: "Enterprise development", description: "Discover the institutional direction of PECTRAN.", href: "/pectran", action: "Explore PECTRAN" },
  { title: "Intellectual exploration", description: "Examine ideas, first principles and the responsibilities of building.", href: "/thinking", action: "Read Insights" },
  { title: "Faith and human development", description: "Explore Scripture, stewardship and the responsibility to cultivate entrusted capacities.", href: "/divine-architecture", action: "Explore The Divine Architecture" },
];

export default function Focus() {
  return (
    <main className="editorial">
      <EnvironmentHero label="Focus" position="center" title="In pursuit of what can be." intro="Current areas of inquiry, development and creation." image={signatureMedia("focus.webp", process.env.NEXT_PUBLIC_FOCUS_IMAGE_URL)}><a className="environment-action" href="#focus-areas">Explore current focus</a></EnvironmentHero>
      <h2 id="focus-areas" tabIndex={-1}>What I’m building.</h2>
      <p>Areas of inquiry and development. These learning resources and institutional directions are not claims of completed research or commercial projects.</p>
      <section className="ej-applied-surface ej-applied-split" aria-labelledby="focus-policy-title">
        <div>
          <h2 id="focus-policy-title">Intelligence needs boundaries.</h2>
          <p>Try a proposed action. An agent can be allowed to read information while a write requires approval, and scope remains a separate boundary.</p>
          <Link className="ej-applied-link" href="/engineering/agents">Study bounded tool execution <span aria-hidden="true">→</span></Link>
        </div>
        <FocusPolicyPreview />
      </section>
      <ul className="editorial-list experience-directory">
        {areas.map((area) => (
          <li key={area.href}>
            <h2>{area.title}</h2>
            <p>{area.description}</p>
            <Link href={area.href}>{area.action}</Link>
          </li>
        ))}
      </ul>
      <section>
        <h2>Purpose and participation</h2>
        <p>Explore the annual spiritual declaration or discuss a meaningful idea.</p>
        <ul className="editorial-list">
          <li><Link href="/my-word/2027">My Word — 2027</Link></li>
          <li><Link href="/collaboration">Ideas and collaboration</Link></li>
        </ul>
      </section>
    </main>
  );
}

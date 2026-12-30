import { signatureMedia } from "@/lib/signature-media";
import { EnvironmentHero } from "@/components/EnvironmentHero";
import { EditorialGateway } from "@/components/EditorialGateway";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";

export const metadata = { ...pageMetadata("PECTRAN", "The independent institutional direction of research, architecture, engineering and enterprise.", "/pectran"), robots: { index: false, follow: false } };

const capabilities = [
  { title: "Research", description: "Investigating questions, testing assumptions and establishing evidence before decisions.", href: "/research" },
  { title: "Architecture", description: "Defining systems, interfaces, boundaries and the conditions for sustainable development.", href: "/engineering/architecture" },
  { title: "Engineering", description: "Transforming concepts into testable implementations through disciplined practice.", href: "/engineering" },
  { title: "Enterprise", description: "Exploring how useful capabilities can become enduring organizations and responsible ventures.", href: "/enterprise" },
];

const learningExamples = [
  { title: "Define a product", description: "Translate a user problem into a measurable outcome and a testable prototype.", href: "/engineering/product" },
  { title: "Design an organizational system", description: "Map capabilities, ownership and dependencies before selecting technology.", href: "/engineering/enterprise" },
  { title: "Validate technical assumptions", description: "Design a reproducible experiment and separate evidence from hypotheses.", href: "/engineering/research" },
];

export default function Pectran() {
  return (
    <main className="editorial ej-institution">
      <EnvironmentHero label="PECTRAN" position="right" title="Architecting what comes next." intro="From first principles to operational reality." image={signatureMedia("enterprise.webp", process.env.NEXT_PUBLIC_ENTERPRISE_IMAGE_URL)}>
        <a className="environment-action" href="#pectran-direction">Explore the institution</a>
      </EnvironmentHero>
      <section className="ej-institution-intro" aria-labelledby="pectran-direction">
        <h2 id="pectran-direction" tabIndex={-1} className="ej-editorial-title">An institution for purposeful creation.</h2>
        <div className="ej-institution-prose">
          <p>PECTRAN is an independent institution in development, focused on research, architecture, engineering and enterprise creation. Its direction is to advance useful ideas from rigorous inquiry toward responsible implementation.</p>
          <p>Evans Jep is its founder. This personal platform introduces the institutional direction while preserving PECTRAN’s distinct identity and governance.</p>
        </div>
      </section>
      <EditorialGateway id="pectran-capabilities" title="Research. Architecture. Engineering. Enterprise." intro="Explore the disciplines that inform the institutional direction through existing public learning and inquiry resources." destinations={capabilities} />
      <section className="ej-institution-method" aria-labelledby="pectran-method">
        <h2 id="pectran-method" className="ej-editorial-title">From an idea to a system.</h2>
        <p className="ej-editorial-description">A disciplined sequence for developing and evaluating an initiative.</p>
        <ol className="ej-method-list">
          {["Discover and understand", "Originate and architect", "Engineer and validate", "Establish and evolve"].map(step => <li key={step} className="ej-method-step">{step}</li>)}
        </ol>
      </section>
      <section className="ej-applied-surface" aria-labelledby="pectran-method-example">
        <h2 id="pectran-method-example">What the method looks like in practice.</h2>
        <p>Illustrative exercise: a small organization wants members to find and resume shared resources. This is not a PECTRAN deployment or client case study.</p>
        <dl className="ej-method-example">
          <div><dt>Discover</dt><dd>Observe where members lose their place.</dd></div>
          <div><dt>Architect</dt><dd>Define resource, search and bookmark boundaries.</dd></div>
          <div><dt>Validate</dt><dd>Test whether a member can resume one saved resource.</dd></div>
          <div><dt>Evolve</dt><dd>Improve the workflow using observed results.</dd></div>
        </dl>
        <Link className="ej-applied-link" href="/engineering/product">Work through a product brief <span aria-hidden="true">→</span></Link>
      </section>
      <EditorialGateway id="pectran-examples" title="Explore applied examples" intro="Instructional exercises from the Engineering Library, not institutional case studies or completed client projects." destinations={learningExamples} />
      <section className="ej-institution-engage" aria-labelledby="pectran-engage">
        <h2 id="pectran-engage" className="ej-editorial-title">Build with intention.</h2>
        <p className="ej-editorial-description">Explore collaboration channels for shared inquiry, ideas and institutional development.</p>
        <Link className="ej-panel-action" href="/collaboration">Explore collaboration</Link>
        <Link className="ej-panel-action" href="/founder">Founder’s Office</Link>
      </section>
    </main>
  );
}

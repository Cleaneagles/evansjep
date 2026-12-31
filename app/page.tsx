import { founderPortraits } from "@/lib/founder-media";
import { signatureMedia } from "@/lib/signature-media";
import { CinematicBackground } from "@/components/CinematicBackground";
import Link from "next/link";
import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import { identity } from "@/lib/identity";
import { publicIdentitySameAs } from "@/lib/public-profiles";
import { pageMetadata } from "@/lib/metadata";
import { startingPoints } from "@/lib/starting-points";
import { professionalServices } from "@/lib/professional-services";
import { StorefrontDemo } from "@/components/StorefrontDemo";
import { FocusPolicyPreview } from "@/components/FocusPolicyPreview";
import { HomeEditorialSelection } from "@/components/HomeEditorialSelection";

const mission = "A founder-led platform for knowledge, technology, enterprise and meaningful creation.";

export const metadata = {
  ...pageMetadata(identity.name, mission, "/"),
  title: { absolute: identity.name },
};

function Arrow() {
  return <span className="home-arrow" aria-hidden="true" />;
}

function ChapterVisual({ source }: { source: string }) {
  return (
    <div className="chapter-visual" aria-hidden="true">
      <Image src={source} alt="" fill sizes="100vw" unoptimized />
    </div>
  );
}

export default function Home() {
  return (
    <main className="home-experience">
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: identity.name,
          url: identity.url,
          sameAs: publicIdentitySameAs,
        }}
      />
      <section className="home-portrait builder-hero ej-opening ej-signature-opening" aria-labelledby="founder-name">
        <div className="ej-opening-visual">
          <CinematicBackground
            source={signatureMedia("opening-desktop.mp4")}
            mobileSource={signatureMedia("opening-mobile.mp4")}
            poster={signatureMedia("opening-desktop.webp")}
            mobilePoster={signatureMedia("opening-mobile.webp")}
          />
        </div>
        <div className="home-portrait-copy">
          <h1 id="founder-name">Beyond the surface.</h1>
          <p>Engineering, research and digital solutions for people building something meaningful.</p>
          <div className="home-actions">
            <Link className="home-button" href="/services">
              Explore services <Arrow />
            </Link>
            <Link className="home-link" href="#home-selection-title">
              Explore my work <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <HomeEditorialSelection />

      <section className="home-founder-story" aria-labelledby="home-founder-title">
        <figure className="home-founder-image"><Image src={founderPortraits.reflection} alt="Evans Jep in brown traditional attire and a cross necklace" fill sizes="(max-width: 50rem) 100vw, 55vw" unoptimized /></figure>
        <div className="home-founder-copy">
          <p className="home-founder-name">Evans Jep · Builder &amp; Founder</p>
          <h2 id="home-founder-title">A life shaped by conviction.</h2>
          <p>Rooted in the values of family, faith and responsibility, my interests bring together knowledge, technology and enterprise. I believe meaningful creation begins with understanding.</p>
          <Link href="/about" className="home-link">Discover the journey <Arrow /></Link>
        </div>
      </section>

      <section className="home-principle-strip" aria-labelledby="home-principle">
        <h2 id="home-principle">Understand deeply. Build responsibly.</h2>
        <Link href="/principles" className="home-link">
          Read the principles <Arrow />
        </Link>
      </section>

      <section className="home-pathways" id="start-here" aria-labelledby="home-pathways-title">
        <div className="home-pathways-intro">
          <h2 className="home-pathways-heading" id="home-pathways-title">What would you like to achieve?</h2>
          <p className="home-pathways-intro-copy">Start with your ambition. Choose a practical roadmap and discover the resources that can help you take your next step.</p>
        </div>
        <ul className="home-pathway-list">
          {startingPoints.map((pathway) => (
            <li className="home-pathway-item" key={pathway.id}>
              <Link className="home-pathway-link" href={`/start/${pathway.id}`}>
                <div><h3 className="home-pathway-title">{pathway.title}</h3><p className="home-pathway-description">{pathway.description}</p></div>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="ej-discovery">
        <aside className="hero-orientation" aria-label="Begin exploring">
          <h2>Find something to learn or build.</h2>
          <search aria-label="Search public resources">
          <form className="ej-home-search" action="/discover" method="get">
            <label htmlFor="home-resource-query">Search lessons, projects and services</label>
            <div className="ej-home-search-input">
              <input id="home-resource-query" type="search" name="q" maxLength={160} placeholder="Try “online store”" />
              <button type="submit" aria-label="Find resources"><span className="ej-search-symbol" aria-hidden="true" /></button>
            </div>
          </form>
          </search>
          <Link href="/engineering"><span>Learn a concept</span><Arrow /></Link>
          <Link href="/studio"><span>Practice a skill</span><Arrow /></Link>
          <Link href="/products"><span>Explore practical launch kits</span><Arrow /></Link>
          <Link href="/research"><span>Investigate a question</span><Arrow /></Link>
          <Link href="/services"><span>Get professional project support</span><Arrow /></Link>
        </aside>
      </div>

      <aside className="home-commercial" aria-labelledby="home-commercial-title">
        <div className="home-commercial-intro">
          <h2 id="home-commercial-title">Build with professional support.</h2>
          <p>Plan a real project around the needs of your business, audience or organization. Explore a service, prepare a brief and consider a tailored quotation before committing.</p>
          <Link href="/services" className="home-commercial-all">Explore all six services <Arrow /></Link>
        </div>
        <ul className="home-commercial-services">
          {professionalServices.filter((service) => ["websites", "commerce", "products"].includes(service.id)).map((service) => (
            <li key={service.id}>
              <Link href={`/services/${service.id}`}>
                <div><h3>{service.title}</h3><p>{service.description}</p></div>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <section className="home-knowledge home-chapter home-feature chapter-creation" aria-labelledby="home-knowledge-title">
        <ChapterVisual source={signatureMedia("creation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-knowledge-title">Beyond using technology.</h2>
          <p>Develop the understanding required to reason about, design and build digital systems.</p>
        </div>
        <article className="chapter-evidence chapter-store" aria-labelledby="evidence-store">
          <p className="chapter-evidence-kind">Interactive learning example</p>
          <h3 id="evidence-store">Build an online store.</h3>
          <p>Try adding items to a fictional basket. See how a storefront connects a product catalogue to quantity and subtotal logic.</p>
          <StorefrontDemo />
          <Link className="chapter-evidence-link" href="/engineering/storefront">Open &amp; download the starter <Arrow /></Link>
        </article>
        <div className="home-chapter-action"><Link href="/engineering" className="home-link">Engineering Library <Arrow /></Link></div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-focus" id="current-work" aria-labelledby="current-work-title">
        <ChapterVisual source={signatureMedia("focus.webp")} />
        <div className="home-section-intro">
          <h2 id="current-work-title">Exploring what comes next.</h2>
          <p>An evolving exploration of intelligent systems, digital infrastructure and enterprise development.</p>
        </div>
        <article className="chapter-evidence chapter-policy" aria-labelledby="evidence-policy">
          <p className="chapter-evidence-kind">Applied intelligence</p>
          <h3 id="evidence-policy">Should an AI agent be allowed to act?</h3>
          <p>Change the proposed action and see how authorization and approval determine the outcome.</p>
          <FocusPolicyPreview />
          <Link className="chapter-evidence-link" href="/engineering/agents">Open the full agent laboratory <Arrow /></Link>
        </article>
        <div className="home-chapter-action"><Link href="/focus" className="home-link">Current focus <Arrow /></Link></div>
      </section>

      <section className="home-discovery home-chapter home-feature chapter-understanding" aria-labelledby="home-discovery-title">
        <ChapterVisual source={signatureMedia("understanding.webp")} />
        <div className="home-section-intro">
          <h2 id="home-discovery-title">Knowledge beyond the moment.</h2>
          <p>Explore learning resources, research and new directions across disciplines.</p>
        </div>
        <article className="chapter-evidence chapter-learning" aria-labelledby="evidence-learning">
          <p className="chapter-evidence-kind">Learning pathway</p>
          <h3 id="evidence-learning">From understanding to building.</h3>
          <ol className="chapter-learning-steps">
            <li><div><Link href="/engineering/software">Start with software contracts</Link><p>Define input, output and failure conditions.</p></div></li>
            <li><div><Link href="/engineering/architecture">Understand system boundaries</Link><p>Separate business policy from infrastructure.</p></div></li>
            <li><div><Link href="/studio/website">Practice a website project</Link><p>Prepare a practical brief and test your understanding.</p></div></li>
          </ol>
          <Link className="chapter-evidence-link" href="/journeys">Find a structured learning journey <Arrow /></Link>
        </article>
        <div className="home-chapter-action"><Link href="/discover" className="home-link">Explore all knowledge <Arrow /></Link></div>
      </section>

      <section className="home-participate home-chapter home-feature chapter-enterprise" aria-labelledby="home-enterprise-title">
        <ChapterVisual source={signatureMedia("enterprise.webp")} />
        <div className="home-section-intro">
          <h2 id="home-enterprise-title">PECTRAN</h2>
          <p>Architecting what comes next. An independent institution bringing research, architecture, engineering and enterprise into a unified direction.</p>
        </div>
        <article className="chapter-evidence chapter-method" aria-labelledby="evidence-method">
          <p className="chapter-evidence-kind">Institutional development framework</p>
          <h3 id="evidence-method">How an idea becomes a system.</h3>
          <ol className="chapter-method-steps">
            <li><strong>Discover &amp; understand</strong><span>Establish the problem and evidence.</span></li>
            <li><strong>Originate &amp; architect</strong><span>Define the concept, boundaries and approach.</span></li>
            <li><strong>Engineer &amp; validate</strong><span>Build and test against requirements.</span></li>
            <li><strong>Establish &amp; evolve</strong><span>Assess readiness and learn from operation.</span></li>
          </ol>
          <p>This is the institution’s development method, not a claim of completed ventures or client work.</p>
          <Link className="chapter-evidence-link" href="/pectran#pectran-method">Explore the method <Arrow /></Link>
        </article>
        <div className="home-chapter-action"><Link href="/pectran" className="home-link">Discover PECTRAN <Arrow /></Link></div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-contemplation" aria-labelledby="home-insights-title">
        <ChapterVisual source={signatureMedia("contemplation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-insights-title">Ideas in perspective.</h2>
          <p>Explore systems thinking, technology, enterprise and the responsibilities of building.</p>
        </div>
        <article className="chapter-evidence chapter-insight" aria-labelledby="evidence-insight">
          <p className="chapter-evidence-kind">Thinking exercise</p>
          <h3 id="evidence-insight">What would change your mind?</h3>
          <p>Before deciding that one approach is better, make the question measurable and test competing explanations.</p>
          <ol className="chapter-insight-steps">
            <li>State one assumption.</li>
            <li>Compare two alternatives under the same conditions.</li>
            <li>Record the evidence that could disprove your assumption.</li>
          </ol>
          <Link className="chapter-evidence-link" href="/engineering/research">Work through evidence over assumptions <Arrow /></Link>
        </article>
        <div className="home-chapter-action"><Link href="/thinking" className="home-link">Explore Insights <Arrow /></Link></div>
      </section>

      <section className="home-professional-notes" aria-label="Professional perspectives">
        <article className="home-professional-note home-professional-method">
          <h2>How I work.</h2>
          <p>Clarity before construction. Explore the principles that guide a considered approach to building.</p>
          <Link href="/about#method" className="home-link">Operating model <Arrow /></Link>
        </article>
        <article className="home-professional-note home-professional-inquiry">
          <h2>Questions worth pursuing.</h2>
          <p>Good work begins with better questions. Explore the research direction and open areas of inquiry.</p>
          <Link href="/research" className="home-link">Explore research <Arrow /></Link>
        </article>
        <article className="home-professional-note home-professional-value">
          <h2>From concept to possibility.</h2>
          <p>Apply what you learn through practical projects and prepare a brief for your next step.</p>
          <Link href="/studio" className="home-link">Explore Practice Studio <Arrow /></Link>
        </article>
      </section>

      <section className="home-closing" aria-labelledby="home-closing-title">
        <h2 className="home-closing-title" id="home-closing-title">What could we build together?</h2>
        <p>Bring your idea, business or digital project into a considered development process.</p>
        <div className="home-actions">
          <Link href="/services" className="home-button">Explore professional services <Arrow /></Link>
          <Link href="/contact" className="home-link">Contact &amp; enquiry information <Arrow /></Link>
        </div>
      </section>
    </main>
  );
}

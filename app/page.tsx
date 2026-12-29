import { founderPortraits } from "@/lib/founder-media";
import { signatureMedia } from "@/lib/signature-media";
import { CinematicBackground } from "@/components/CinematicBackground";
import Link from "next/link";
import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";
import { startingPoints } from "@/lib/starting-points";
import { professionalServices } from "@/lib/professional-services";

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
        }}
      />
      <section className="home-portrait builder-hero" aria-labelledby="founder-name">
        <CinematicBackground
          poster={signatureMedia("purpose.webp")}
          mobilePoster={signatureMedia("purpose-secondary.webp")}
          movingPoster
        />
        <div className="home-portrait-copy">
          <h1 id="founder-name">Where ideas take shape.</h1>
          <p>Explore knowledge, develop your capabilities and turn possibilities into meaningful creations.</p>
          <p className="builder-signature">Rooted in Christ.</p>
          <div className="home-actions">
            <Link className="home-button" href="#start-here">
              Find your starting point <Arrow />
            </Link>
            <Link className="home-link" href="/about">
              Biography <Arrow />
            </Link>
          </div>
        </div>
        <aside className="hero-orientation" aria-label="Begin exploring">
          <h2>What brings you here?</h2>
          <Link href="/engineering"><span>Learn a concept</span><Arrow /></Link>
          <Link href="/studio"><span>Practice a skill</span><Arrow /></Link>
          <Link href="/research"><span>Investigate a question</span><Arrow /></Link>
          <Link href="/services"><span>Get professional project support</span><Arrow /></Link>
        </aside>
      </section>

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
          <Link href="/engineering" className="home-link">Engineering Library <Arrow /></Link>
        </div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-focus" id="current-work" aria-labelledby="current-work-title">
        <ChapterVisual source={signatureMedia("focus.webp")} />
        <div className="home-section-intro">
          <h2 id="current-work-title">Exploring what comes next.</h2>
          <p>An evolving exploration of intelligent systems, digital infrastructure and enterprise development.</p>
          <Link href="/focus" className="home-link">Current focus <Arrow /></Link>
        </div>
      </section>

      <section className="home-discovery home-chapter home-feature chapter-understanding" aria-labelledby="home-discovery-title">
        <ChapterVisual source={signatureMedia("understanding.webp")} />
        <div className="home-section-intro">
          <h2 id="home-discovery-title">Knowledge beyond the moment.</h2>
          <p>Explore learning resources, research and new directions across disciplines.</p>
          <Link href="/discover" className="home-link">Explore all knowledge <Arrow /></Link>
        </div>
      </section>

      <section className="home-participate home-chapter home-feature chapter-enterprise" aria-labelledby="home-enterprise-title">
        <ChapterVisual source={signatureMedia("enterprise.webp")} />
        <div className="home-section-intro">
          <h2 id="home-enterprise-title">PECTRAN</h2>
          <p>Architecting what comes next. An independent institution bringing research, architecture, engineering and enterprise into a unified direction.</p>
          <Link href="/pectran" className="home-link">Discover PECTRAN <Arrow /></Link>
        </div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-contemplation" aria-labelledby="home-insights-title">
        <ChapterVisual source={signatureMedia("contemplation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-insights-title">Ideas in perspective.</h2>
          <p>Explore systems thinking, technology, enterprise and the responsibilities of building.</p>
          <Link href="/thinking" className="home-link">Explore Insights <Arrow /></Link>
        </div>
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

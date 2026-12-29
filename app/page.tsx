import { founderPortraits } from "@/lib/founder-media";
import { signatureMedia } from "@/lib/signature-media";
import { CinematicBackground } from "@/components/CinematicBackground";
import Link from "next/link";
import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

const mission = identity.mission;
const visitorPaths = [
  { title: "Start a business", description: "Give a business idea a clear starting point.", href: "/collaboration/business" },
  { title: "Learn digital skills", description: "Develop practical, independent capability.", href: "/engineering" },
  { title: "Build a website", description: "Create a useful digital presence.", href: "/collaboration/engineering" },
  { title: "Develop an idea", description: "Find a direction for an emerging idea.", href: "/collaboration/ideas" },
  { title: "Create a product", description: "Move from concept toward a product.", href: "/focus" },
  { title: "Develop an organization", description: "Build digital capability for your organization.", href: "/collaboration/institutional" },
] as const;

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
          <h1 id="founder-name">Entrusted with purpose.</h1>
          <p>Pursuing understanding, cultivating possibilities and creating lasting value.</p>
          <p className="builder-signature">Rooted in Christ.</p>
          <div className="home-actions">
            <Link className="home-button" href="#current-work">
              Explore my work <Arrow />
            </Link>
            <Link className="home-link" href="/about">
              Biography <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-founder-story" aria-labelledby="home-founder-title">
        <figure className="home-founder-image"><Image src={founderPortraits.reflection} alt="Evans Jep in brown traditional attire and a cross necklace" fill sizes="(max-width: 50rem) 100vw, 55vw" unoptimized /></figure>
        <div className="home-founder-copy">
          <p className="home-founder-name">Evans Jep · Founder</p>
          <h2 id="home-founder-title">A life entrusted with purpose.</h2>
          <p>Rooted in the values of family, faith and responsibility, I pursue understanding and purposeful creation.</p>
          <Link href="/about" className="home-link">Discover the journey <Arrow /></Link>
        </div>
      </section>

      <section className="home-principle-strip" aria-labelledby="home-principle">
        <h2 id="home-principle">{identity.principle}</h2>
        <Link href="/principles" className="home-link">
          Read the principles <Arrow />
        </Link>
      </section>

      <section className="home-pathways" aria-labelledby="home-pathways-title">
        <div className="home-pathways-intro">
          <h2 className="home-pathways-heading" id="home-pathways-title">Ideas deserve to become reality.</h2>
          <p className="home-pathways-intro-copy">Begin wherever you are. Choose a direction, then discover the resources and opportunities that fit your next step.</p>
        </div>
        <ul className="home-pathway-list">
          {visitorPaths.map((pathway) => (
            <li className="home-pathway-item" key={pathway.title}>
              <Link className="home-pathway-link" href={pathway.href}>
                <div><h3 className="home-pathway-title">{pathway.title}</h3><p className="home-pathway-description">{pathway.description}</p></div>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-participate home-chapter home-feature chapter-enterprise" aria-labelledby="home-enterprise-title">
        <ChapterVisual source={signatureMedia("enterprise.webp")} />
        <div className="home-section-intro">
          <h2 id="home-enterprise-title">PECTRAN</h2>
          <p>Architecting what comes next. A distinct institutional direction for ideas that demand deeper research and responsible engineering.</p>
          <Link href="/pectran" className="home-link">Institutional introduction <Arrow /></Link>
        </div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-focus" id="current-work" aria-labelledby="current-work-title">
        <ChapterVisual source={signatureMedia("focus.webp")} />
        <div className="home-section-intro">
          <h2 id="current-work-title">What I’m building.</h2>
          <p>An evolving practice of inquiry, experimentation and development.</p>
          <Link href="/focus" className="home-link">Current focus <Arrow /></Link>
        </div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-creation" aria-labelledby="home-knowledge-title">
        <ChapterVisual source={signatureMedia("creation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-knowledge-title">The intelligence behind creation.</h2>
          <p>Go beyond using technology. Understand how it works, and learn to build with confidence.</p>
          <Link href="/engineering" className="home-link">Engineering Library <Arrow /></Link>
        </div>
      </section>

      <section className="home-discovery home-chapter home-feature chapter-understanding" aria-labelledby="home-discovery-title">
        <ChapterVisual source={signatureMedia("understanding.webp")} />
        <div className="home-section-intro">
          <h2 id="home-discovery-title">Knowledge beyond the moment.</h2>
          <p>Find perspectives, technical resources and opportunities to deepen your understanding.</p>
          <Link href="/discover" className="home-link">Explore all knowledge <Arrow /></Link>
        </div>
      </section>

      <section className="home-knowledge home-chapter home-feature chapter-contemplation" aria-labelledby="home-insights-title">
        <ChapterVisual source={signatureMedia("contemplation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-insights-title">A longer view.</h2>
          <p>Thoughtful perspectives on the decisions, possibilities and responsibilities that shape what comes next.</p>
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
          <h2>Value beyond the immediate.</h2>
          <p>Consider what it means to build for enduring usefulness, responsibility and contribution.</p>
          <Link href="/impact" className="home-link">Impact &amp; Legacy <Arrow /></Link>
        </article>
      </section>

      <section className="home-closing" aria-labelledby="home-closing-title">
        <h2 className="home-closing-title" id="home-closing-title">Let’s discuss what comes next.</h2>
        <p>If you have an idea, a challenge or a project to discuss, let’s find a meaningful next step.</p>
        <div className="home-actions">
          <Link href="/collaboration" className="home-button">Ideas &amp; Collaboration <Arrow /></Link>
          <Link href="/contact" className="home-link">Send an enquiry <Arrow /></Link>
        </div>
      </section>
    </main>
  );
}

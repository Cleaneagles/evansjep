import { founderPortraits } from "@/lib/founder-media";
import { signatureMedia } from "@/lib/signature-media";
import { CinematicBackground } from "@/components/CinematicBackground";
import Link from "next/link";
import Image from "next/image";
import { JsonLd } from "@/components/JsonLd";
import { annualWords } from "@/lib/annual-word";
import { lessons } from "@/lib/engineering-lessons";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

const mission = identity.mission;
const featuredLessons = lessons.filter((lesson) => ["architecture", "distributed"].includes(lesson.id));
const annualWord = annualWords[0];
const visitorPaths = [
  { title: "Start a business", description: "Explore a commercial idea or opportunity.", href: "/collaboration/business" },
  { title: "Learn digital skills", description: "Study practical engineering lessons and exercises.", href: "/engineering" },
  { title: "Build a website", description: "Prepare a website or digital project for discussion.", href: "/collaboration/engineering" },
  { title: "Develop an idea", description: "Clarify a concept and the problem it could solve.", href: "/collaboration/ideas" },
  { title: "Create a product", description: "Explore how research and engineering inform creation.", href: "/focus" },
  { title: "Develop an organization", description: "Explore an institutional initiative or digital opportunity.", href: "/collaboration/institutional" },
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
      <Image src={source} alt="" fill sizes="(max-width: 800px) 90vw, 50vw" unoptimized />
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
          source={signatureMedia("purpose-architecture-desktop.mp4", process.env.NEXT_PUBLIC_HOME_VIDEO_URL)}
          poster={signatureMedia("purpose-architecture-desktop.webp", process.env.NEXT_PUBLIC_HOME_POSTER_URL)}
          mobileSource={signatureMedia("purpose-architecture-mobile.mp4", process.env.NEXT_PUBLIC_HOME_MOBILE_VIDEO_URL || process.env.NEXT_PUBLIC_HOME_VIDEO_URL)}
          mobilePoster={signatureMedia("purpose-architecture-mobile.webp", process.env.NEXT_PUBLIC_HOME_MOBILE_POSTER_URL || process.env.NEXT_PUBLIC_HOME_POSTER_URL)}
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
        <figure className="home-founder-image"><Image src={founderPortraits.seated} alt="Evans Jep in white traditional attire, seated in reflection" fill sizes="(max-width: 50rem) 100vw, 42vw" /></figure>
        <div className="home-founder-copy">
          <p className="home-founder-name">Evans Jep · Founder</p>
          <h2 id="home-founder-title">A life entrusted with purpose.</h2>
          <p>Rooted in the values of family, faith and responsibility, Evans Jep’s journey reflects a continuing pursuit of knowledge, purposeful creation and lasting impact.</p>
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
          <p className="home-pathways-intro-copy">Choose what you want to explore. Discover existing resources or prepare an idea for discussion.</p>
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

      <section className="home-participate home-chapter chapter-enterprise" aria-label="Institution and collaboration">
        <ChapterVisual source={signatureMedia("enterprise.webp")} />
        <article>
          <h2>PECTRAN</h2>
          <p>Architecting what comes next.</p>
          <Link href="/pectran" className="home-link">
            Institutional introduction <Arrow />
          </Link>
        </article>
        <article>
          <h2>Current focus</h2>
          <p>Areas of inquiry and development.</p>
          <Link href="/focus" className="home-link">
            Explore focus <Arrow />
          </Link>
        </article>
        <article>
          <h2>Possibilities worth building.</h2>
          <p>Research, engineering and purposeful creation.</p>
          <Link href="/collaboration" className="home-link">
            Discuss an idea <Arrow />
          </Link>
        </article>
      </section>

      <section className="home-knowledge home-chapter chapter-focus" id="current-work" aria-labelledby="current-work-title">
        <ChapterVisual source={signatureMedia("focus.webp")} />
        <div className="home-section-intro">
          <h2 id="current-work-title">What I’m building.</h2>
          <p>Explore current areas of inquiry, engineering and purposeful creation.</p>
          <Link href="/focus" className="home-link">Current focus <Arrow /></Link>
        </div>
        <ul className="home-reading-list">
          <li><Link href="/engineering/agents"><span><small>Learning laboratory</small>Applied intelligence</span><Arrow /></Link></li>
          <li><Link href="/engineering/architecture"><span><small>Technical education</small>Systems architecture</span><Arrow /></Link></li>
          <li><Link href="/pectran"><span><small>Institutional direction</small>Enterprise development</span><Arrow /></Link></li>
        </ul>
      </section>

      <section className="home-knowledge home-chapter chapter-creation" aria-labelledby="home-knowledge-title">
        <ChapterVisual source={signatureMedia("creation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-knowledge-title">The intelligence behind creation.</h2>
          <p>
            Explore technical lessons, practical exercises and the reasoning behind engineering
            decisions.
          </p>
          <Link href="/engineering" className="home-link">
            Engineering Library <Arrow />
          </Link>
        </div>
        <ul className="home-reading-list">
          {featuredLessons.map((lesson) => (
            <li key={lesson.id}>
              <Link href={`/engineering/${lesson.id}`}>
                <span>
                  <small>{lesson.domain} · Lesson</small>
                  {lesson.title}
                </span>
                <Arrow />
              </Link>
            </li>
          ))}
          <li>
            <Link href="/thinking">
              <span>
                <small>Intellectual exploration</small>
                Explore Insights
              </span>
              <Arrow />
            </Link>
          </li>
        </ul>
      </section>

      <section className="home-discovery home-chapter chapter-understanding" aria-label="Explore the platform">
        <ChapterVisual source={signatureMedia("understanding.webp")} />
        <div>
          <h2>Knowledge beyond the moment.</h2>
          <p>Read, learn, investigate and exchange ideas.</p>
          <Link href="/discover" className="home-link">Explore all knowledge <Arrow /></Link>
        </div>
        <ul className="home-reading-list">
          <li><Link href="/books"><span><small>Publishing</small>Books &amp; Publications</span><Arrow /></Link></li>
          <li><Link href="/engineering/agents"><span><small>Applied intelligence</small>Agentic Systems Laboratory</span><Arrow /></Link></li>
          <li><Link href="/my-library"><span><small>Personal learning</small>My Library</span><Arrow /></Link></li>
          <li><Link href="/community"><span><small>Intellectual exchange</small>The Forum</span><Arrow /></Link></li>
        </ul>
      </section>

      <section className="home-spiritual home-chapter chapter-contemplation" aria-label="Faith and human development">
        <ChapterVisual source={signatureMedia("contemplation.webp")} />
        <article>
          <h2>Created with purpose.</h2>
          <p>Scripture, human dignity, stewardship and spiritual formation.</p>
          <Link href="/divine-architecture" className="home-link">
            The Divine Architecture <Arrow />
          </Link>
        </article>
        <article className="home-declaration">
          <h2>My Word — {annualWord.year}</h2>
          <blockquote>
            {annualWord.declaration.slice(0, 3).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </blockquote>
          <Link href={`/my-word/${annualWord.year}`} className="home-link">
            Read the declaration <Arrow />
          </Link>
        </article>
      </section>

      <section className="home-closing" aria-labelledby="home-closing-title">
        <h2 className="home-closing-title" id="home-closing-title">Let’s discuss what comes next.</h2>
        <div className="home-actions">
          <Link href="/collaboration" className="home-button">Ideas &amp; Collaboration <Arrow /></Link>
          <Link href="/contact" className="home-link">Send an enquiry <Arrow /></Link>
        </div>
      </section>
    </main>
  );
}

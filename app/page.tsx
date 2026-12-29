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
  { title: "Start a business", description: "Clarify who you serve, what you offer and how the business could create value.", href: "/collaboration/business" },
  { title: "Learn digital skills", description: "Build foundations through structured lessons, exercises and independent practice.", href: "/engineering" },
  { title: "Build a website", description: "Define a useful website for a business, church, school or organization.", href: "/collaboration/engineering" },
  { title: "Develop an idea", description: "Turn an initial thought into a defined problem, audience and exploration plan.", href: "/collaboration/ideas" },
  { title: "Create a product", description: "Explore product decisions, requirements and the path from concept to prototype.", href: "/focus" },
  { title: "Develop an organization", description: "Consider how digital systems can support an organization’s mission and operations.", href: "/collaboration/institutional" },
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
          <p>Rooted in the values of family, faith and responsibility, my journey is a continuing pursuit of understanding and purposeful creation. I believe knowledge gains its fullest value when it helps us build responsibly and serve others.</p>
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
          <p className="home-pathways-intro-copy">Whether you are beginning a business, learning a digital skill or bringing an idea to life, start with the problem you want to solve. Explore learning resources or prepare a practical brief for collaboration.</p>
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
          <p>Architecting what comes next. PECTRAN brings research, architecture, engineering and enterprise into one institutional direction: understand first, then design and establish systems responsibly.</p>
          <Link href="/pectran" className="home-link">
            Institutional introduction <Arrow />
          </Link>
        </article>
        <article>
          <h2>Current focus</h2>
          <p>Explore the questions that shape my work, from software infrastructure and applied intelligence to knowledge systems and independent enterprise.</p>
          <Link href="/focus" className="home-link">
            Explore focus <Arrow />
          </Link>
        </article>
        <article>
          <h2>Possibilities worth building.</h2>
          <p>A promising idea needs more than enthusiasm. Define its purpose, test the assumptions and consider what a meaningful first implementation would require.</p>
          <Link href="/collaboration" className="home-link">
            Discuss an idea <Arrow />
          </Link>
        </article>
      </section>

      <section className="home-knowledge home-chapter chapter-focus" id="current-work" aria-labelledby="current-work-title">
        <ChapterVisual source={signatureMedia("focus.webp")} />
        <div className="home-section-intro">
          <h2 id="current-work-title">What I’m building.</h2>
          <p>My work begins with understanding how things function and why they matter. Explore the active areas of inquiry, learning and development that connect ideas to useful systems.</p>
          <Link href="/focus" className="home-link">Current focus <Arrow /></Link>
        </div>
        <ul className="home-reading-list">
          <li><Link href="/engineering/agents"><span><small>Learning laboratory</small>Applied intelligence</span><Arrow /></Link></li>
          <li><Link href="/engineering/architecture"><span><small>Technical education</small>Systems architecture</span><Arrow /></Link></li>
          <li><Link href="/pectran"><span><small>Institutional direction</small>Enterprise development</span><Arrow /></Link></li>
          <li><Link href="/engineering/product"><span><small>Practical exploration</small>Product architecture</span><Arrow /></Link></li>
        </ul>
      </section>

      <section className="home-knowledge home-chapter chapter-creation" aria-labelledby="home-knowledge-title">
        <ChapterVisual source={signatureMedia("creation.webp")} />
        <div className="home-section-intro">
          <h2 id="home-knowledge-title">The intelligence behind creation.</h2>
          <p>
            Learn to reason about digital systems, not merely use tools. The Engineering Library brings together foundational lessons, practical exercises and the decisions that make software understandable, resilient and maintainable.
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
          <li><Link href="/journeys"><span><small>Structured progression</small>Learning journeys</span><Arrow /></Link></li>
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
          <p>Read across engineering, research, publishing and Scripture. Find an article, follow a structured learning journey, or explore the public knowledge collections at your own pace.</p>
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
          <p>Faith informs the way I understand purpose, human dignity and responsibility. Explore Scripture-led reflections on stewardship, formation and the responsibility to create with care.</p>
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
        <p>Bring a question, a new idea or a defined digital project. Begin with clarity about the outcome you want to achieve.</p>
        <div className="home-actions">
          <Link href="/collaboration" className="home-button">Ideas &amp; Collaboration <Arrow /></Link>
          <Link href="/contact" className="home-link">Send an enquiry <Arrow /></Link>
        </div>
      </section>
    </main>
  );
}

import { signatureMedia } from "@/lib/signature-media";
import { CinematicBackground } from "@/components/CinematicBackground";
import Link from "next/link";
import { ArchitecturePicture } from "@/components/ArchitecturePicture";
import type { ArchitectureKey } from "@/lib/architecture-collection";
import { JsonLd } from "@/components/JsonLd";
import { annualWords } from "@/lib/annual-word";
import { lessons } from "@/lib/engineering-lessons";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

const mission = identity.mission;
const featuredLessons = lessons.filter((lesson) => ["architecture", "distributed"].includes(lesson.id));
const annualWord = annualWords[0];

export const metadata = {
  ...pageMetadata(identity.name, mission, "/"),
  title: { absolute: identity.name },
};

function Arrow() {
  return <span className="home-arrow" aria-hidden="true" />;
}

function ChapterVisual({ asset }: { asset: ArchitectureKey }) {
  return <div className="chapter-visual" aria-hidden="true"><ArchitecturePicture asset={asset} /></div>;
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

      <section className="home-principle-strip" aria-labelledby="home-principle">
        <h2 id="home-principle">{identity.principle}</h2>
        <Link href="/principles" className="home-link">
          Read the principles <Arrow />
        </Link>
      </section>

      <section className="ej-home-light" aria-labelledby="ej-light-title">
        <figure className="ej-feature-image"><ArchitecturePicture asset="light" /></figure>
        <div className="ej-feature-copy"><span className="ej-eyebrow">Orientation</span><h2 id="ej-light-title">Understanding before creation.</h2><p>The pursuit of clarity, responsibility and lasting value informs the work presented across this platform.</p><Link className="home-link" href="/principles">The guiding principles <Arrow /></Link></div>
      </section>
      <section className="ej-founder-feature" aria-labelledby="ej-founder-title">
        <div className="ej-feature-copy"><span className="ej-eyebrow">Founder</span><h2 id="ej-founder-title">A life devoted to purpose.</h2><p>Research, architecture, engineering and enterprise belong to a larger responsibility: creating with understanding and conviction.</p><Link className="home-link" href="/about">Discover the biography <Arrow /></Link></div>
        <figure className="ej-feature-image"><ArchitecturePicture asset="geometry" /></figure>
      </section>
      <section className="home-knowledge home-chapter chapter-creation" aria-labelledby="home-knowledge-title">
        <ChapterVisual asset="precision" />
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

      <section className="home-knowledge home-chapter chapter-focus" id="current-work" aria-labelledby="current-work-title">
        <ChapterVisual asset="perspective" />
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

      <section className="home-discovery home-chapter chapter-understanding" aria-label="Explore the platform">
        <ChapterVisual asset="knowledge" />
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
        <ChapterVisual asset="contemplation" />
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

      <section className="home-participate home-chapter chapter-enterprise" aria-label="Institution and collaboration">
        <ChapterVisual asset="enterprise" />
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
      <section className="ej-ventures-feature" aria-labelledby="ej-ventures-title">
        <figure className="ej-feature-image"><ArchitecturePicture asset="systems" /></figure>
        <div className="ej-feature-copy"><span className="ej-eyebrow">Research / Enterprise</span><h2 id="ej-ventures-title">Systems worth establishing.</h2><p>Investigating technologies and institutions that could make ideas useful, sustainable and accountable.</p><Link href="/research" className="home-link">Explore research <Arrow /></Link></div>
      </section>
      <section className="ej-horizon-feature" aria-labelledby="ej-horizon-title">
        <div className="ej-feature-copy"><span className="ej-eyebrow">Long-term direction</span><h2 id="ej-horizon-title">Architecting beyond the present.</h2><p>Independent ventures and institutional work retain distinct identities, with progress described as verified rather than presumed.</p><Link href="/focus" className="home-link">Current work and direction <Arrow /></Link></div>
        <figure className="ej-feature-image"><ArchitecturePicture asset="horizon" /></figure>
      </section>
      <section className="ej-collaboration-feature" aria-labelledby="ej-collaboration-title">
        <figure className="ej-feature-image"><ArchitecturePicture asset="collaboration" /></figure>
        <div className="ej-feature-copy"><span className="ej-eyebrow">An invitation</span><h2 id="ej-collaboration-title">Meaningful work begins with a conversation.</h2><p>For considered research, engineering and institution-building conversations.</p><Link href="/collaboration" className="home-link">Explore collaboration <Arrow /></Link></div>
      </section>
    </main>
  );
}

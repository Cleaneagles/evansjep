import Image from "next/image";
import Link from "next/link";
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
      <section className="home-portrait" aria-labelledby="founder-name">
        <Image
          src="/photos/evans-jep-hero-enhanced.webp"
          alt="Evans Jep seated in white traditional attire and a red cap, reflected in a mirror."
          fill
          priority
          unoptimized
          sizes="(max-width: 800px) 100vw, 1152px"
          className="home-portrait-image"
        />
        <div className="home-portrait-copy">
          <h1 id="founder-name">{identity.name}</h1>
          <p className="home-builder">{identity.positioning}</p>
          <p>{mission}</p>
          <div className="home-actions">
            <Link className="home-button" href="/pectran">
              Explore PECTRAN <Arrow />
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

      <section className="home-knowledge" aria-labelledby="home-knowledge-title">
        <div className="home-section-intro">
          <h2 id="home-knowledge-title">Understand how systems work.</h2>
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

      <section className="home-discovery" aria-label="Explore the platform">
        <div>
          <h2>Knowledge into creation.</h2>
          <p>Read, learn, investigate and exchange ideas.</p>
        </div>
        <ul className="home-reading-list">
          <li><Link href="/books"><span><small>Publishing</small>Books &amp; Publications</span><Arrow /></Link></li>
          <li><Link href="/engineering/agents"><span><small>Applied intelligence</small>Agentic Systems Laboratory</span><Arrow /></Link></li>
          <li><Link href="/my-library"><span><small>Personal learning</small>My Library</span><Arrow /></Link></li>
          <li><Link href="/community"><span><small>Intellectual exchange</small>The Forum</span><Arrow /></Link></li>
        </ul>
      </section>

      <section className="home-spiritual" aria-label="Faith and human development">
        <article>
          <h2>The Divine Architecture</h2>
          <p>Scripture, human dignity, stewardship and spiritual formation.</p>
          <Link href="/divine-architecture" className="home-link">
            Explore the knowledge library <Arrow />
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

      <section className="home-participate" aria-label="Institution and collaboration">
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
          <h2>Ideas &amp; collaboration</h2>
          <p>Research, engineering and purposeful creation.</p>
          <Link href="/collaboration" className="home-link">
            Discuss an idea <Arrow />
          </Link>
        </article>
      </section>
    </main>
  );
}

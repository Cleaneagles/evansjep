import Image from "next/image";
import Link from "next/link";
import { ArchitecturePicture } from "@/components/ArchitecturePicture";
import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Founder & Biography", identity.description, "/about");

const method = [
  "Discover and understand the problem",
  "Define the purpose and system boundaries",
  "Architect the product, interfaces and data",
  "Engineer and integrate the implementation",
  "Validate security, accessibility and reliability",
  "Establish the system and iterate responsibly",
] as const;

const pursuits = [
  ["Engineering", "Understanding systems and developing capabilities.", "/engineering"],
  ["Research", "Exploring questions and advancing understanding.", "/research"],
  ["Writing", "Preserving and communicating knowledge.", "/thinking"],
  ["Enterprise", "Developing institutions and enduring value.", "/pectran"],
  ["Spiritual development", "Exploring Scripture, purpose and responsibility.", "/divine-architecture"],
] as const;

export default function About() {
  return (
    <Editorial title={identity.name} intro="Rooted in Christ, shaped by knowledge and committed to the responsibility of creation." environment={{ title: "A life devoted to purpose.", image: process.env.NEXT_PUBLIC_BIOGRAPHY_IMAGE_URL || "/photos/founder-silhouette.webp" }}>
      <div className="biography-experience">
        <nav aria-label="Founder page sections" className="founder-section-nav">
          <a href="#biography">Biography</a>
          <a href="#faith">Faith &amp; convictions</a>
          <a href="#method">Operating model</a>
          <a href="#pursuits">Work &amp; interests</a>
          <a href="#office">Founder&apos;s Office</a>
          <a href="#media">Media &amp; press</a>
        </nav>
        <figure className="ej-biography-still" aria-label="Architectural editorial image, separate from authentic founder photography"><ArchitecturePicture asset="monument" /></figure>
        <section id="biography" className="reading reading-section">
          <h2>To understand. To create. To contribute.</h2>
          <p><strong>{identity.positioning}</strong> {identity.mission}</p>
          <p>I am drawn to the work of turning ideas into coherent systems, useful products and enduring institutions. My approach connects research, architecture, engineering and enterprise rather than treating software as a collection of disconnected features.</p>
          <p>Artificial intelligence is a tool for extending human capability. Architecture, judgment, evidence, responsibility and security remain essential.</p>
          <p>{identity.signature}</p>
          <Link href="#media">Media &amp; Press</Link>
          <figure className="biography-portrait"><Image src="/photos/about-standing.webp" alt="Evans Jep standing" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized loading="eager" /></figure>
        </section>
        <section id="faith" className="biography-conviction">
          <h2>Faith and personal convictions.</h2>
          <p>{identity.foundation}</p>
          <Link href="/faith">Explore Faith &amp; Convictions</Link>
          <figure className="biography-portrait"><Image src="/photos/about-seated.webp" alt="Evans Jep seated" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized loading="eager" /></figure>
        </section>
        <figure className="ej-biography-still" aria-label="Editorial architectural study"><ArchitecturePicture asset="heritage" /></figure>
        <section id="method" className="reading reading-section">
          <h2>From understanding to operational reality.</h2>
          <p>My working method starts with purpose and ends with a system that can be understood, evaluated, maintained and improved.</p>
          <ol className="editorial-list">
            {method.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p><Link href="/principles">Read the principles that guide this work</Link></p>
        </section>
        <section id="pursuits" className="reading reading-section">
          <h2>Research, architecture, engineering and enterprise.</h2>
          <p>My current direction includes software and digital infrastructure, applied intelligence, knowledge systems and commercial operations. These are areas of inquiry and development, not claims of completed products or operating ventures.</p>
          <ul className="editorial-list experience-directory">
            {pursuits.map(([title, description, href]) => <li key={href}><h3><Link href={href}>{title}</Link></h3><p>{description}</p></li>)}
          </ul>
        </section>
        <section id="office" className="reading reading-section">
          <h2>Purpose expressed through institutions.</h2>
          <p>PECTRAN is an independent institutional expression of research, architecture, engineering and enterprise creation.</p>
          <p>The Founder’s Office connects strategic direction, institutional stewardship and professional engagement.</p>
          <Link href="/founder">Explore the detailed Founder&apos;s Office</Link>
          <p><Link href="/pectran">Discover PECTRAN</Link></p>
        </section>
        <section className="reading reading-section">
          <h2>A life in continuous formation.</h2>
          <p>Learning, building and reflection belong together. I use this platform to share established knowledge, document the process of developing capabilities and invite thoughtful collaboration. Personal convictions and independent enterprise activity retain their own boundaries.</p>
          <ul className="editorial-list">
            <li><Link href="/my-word/2027">My Word — 2027</Link></li>
            <li><Link href="/divine-architecture">The Divine Architecture</Link></li>
            <li><Link href="/focus">Current focus</Link></li>
            <li><Link href="/books">Books &amp; Publications</Link></li>
          </ul>
        </section>
        <section id="media" className="reading reading-section">
          <h2>Media &amp; press</h2>
          <p>Approved public biography, editorial enquiries and media correspondence have one clear point of entry.</p>
          <p><Link href="/media">Media information</Link></p>
          <p><Link href="/contact">Contact and enquiries</Link></p>
        </section>
        <section className="biography-closing"><h2>Creating lasting value and advancing God’s purpose.</h2></section>
      </div>
    </Editorial>
  );
}

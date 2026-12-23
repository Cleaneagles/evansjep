import Image from "next/image";
import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Founder & Biography", identity.description, "/about");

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
          <a href="#pursuits">Work &amp; interests</a>
          <a href="#office">Founder&apos;s Office</a>
          <a href="#media">Media &amp; press</a>
        </nav>
        <section id="biography" className="reading reading-section">
          <h2>To understand. To create. To contribute.</h2>
          <p>This is my personal platform: a space for my interests, convictions, experiences and evolving perspectives, as well as my intellectual and professional pursuits.</p>
          <Link href="#media">Media &amp; Press</Link>
          <figure className="biography-portrait"><Image src="/photos/about-standing.webp" alt="Evans Jep standing" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized /></figure>
        </section>
        <section id="faith" className="biography-conviction">
          <h2>Faith and personal convictions.</h2>
          <p>{identity.foundation}</p>
          <Link href="/faith">Explore Faith &amp; Convictions</Link>
          <figure className="biography-portrait"><Image src="/photos/about-seated.webp" alt="Evans Jep seated" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized /></figure>
        </section>
        <section id="pursuits" className="reading reading-section">
          <h2>Intellectual and professional pursuits</h2>
          <ul className="editorial-list">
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
          <p>Personal interests and perspectives have a place here independently of enterprise activities. Explore the existing public collections as this record develops.</p>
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

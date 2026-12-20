import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("About", identity.description, "/about");

const pursuits = [
  ["Engineering", "Understanding systems and developing capabilities.", "/engineering"],
  ["Research", "Exploring questions and advancing understanding.", "/research"],
  ["Writing", "Preserving and communicating knowledge.", "/thinking"],
  ["Enterprise", "Developing institutions and enduring value.", "/pectran"],
  ["Spiritual development", "Exploring Scripture, purpose and responsibility.", "/divine-architecture"],
] as const;

export default function About() {
  return (
    <Editorial title={identity.name} intro="Rooted in Christ, shaped by knowledge and committed to the responsibility of creation." environment={{ title: "A life devoted to purpose.", image: process.env.NEXT_PUBLIC_BIOGRAPHY_IMAGE_URL || "/photos/evans-jep-hero-enhanced.webp" }}>
      <div className="biography-experience">
        <section className="reading reading-section">
          <h2>To understand. To create. To contribute.</h2>
          <p>This platform brings together intellectual inquiry, engineering, research, technology development and enterprise creation as expressions of purposeful work.</p>
          <Link href="/media">Biography &amp; Media</Link>
        </section>
        <section className="biography-conviction">
          <h2>Made in His image, we should create.</h2>
          <p>{identity.foundation}</p>
          <Link href="/principles">Read the principles</Link>
        </section>
        <section className="reading reading-section">
          <h2>Intellectual and professional pursuits</h2>
          <ul className="editorial-list">
            {pursuits.map(([title, description, href]) => <li key={href}><h3><Link href={href}>{title}</Link></h3><p>{description}</p></li>)}
          </ul>
        </section>
        <section className="reading reading-section">
          <h2>Purpose expressed through institutions.</h2>
          <p>PECTRAN is an independent institutional expression of research, architecture, engineering and enterprise creation.</p>
          <Link href="/pectran">Discover PECTRAN</Link>
        </section>
        <section className="reading reading-section">
          <h2>A life in continuous formation.</h2>
          <ul className="editorial-list">
            <li><Link href="/my-word/2027">My Word — 2027</Link></li>
            <li><Link href="/divine-architecture">The Divine Architecture</Link></li>
            <li><Link href="/focus">Current focus</Link></li>
            <li><Link href="/books">Books &amp; Publications</Link></li>
          </ul>
        </section>
        <section className="biography-closing"><h2>Creating lasting value and advancing God’s purpose.</h2></section>
      </div>
    </Editorial>
  );
}

import Image from "next/image";
import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { PublicProfileLinks } from "@/components/PublicProfileLinks";
import { biographyPortraitScenes, founderPortraits } from "@/lib/founder-media";
import { signatureMedia } from "@/lib/signature-media";
import { biography } from "@/lib/biography";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Founder & Biography", "Jonas Evans Ejiofor — Nigerian builder, founder of PECTRAN and independent learner. Rooted in Christ, pursuing purposeful creation.", "/about");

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
    <Editorial title={identity.name} intro="Rooted in Christ. Shaped by responsibility, learning and purposeful creation." environment={{ label: "Founder & Biography", title: "A life entrusted with purpose.", cinematic: { source: signatureMedia("purpose-architecture-desktop.mp4"), mobileSource: signatureMedia("purpose-architecture-mobile.mp4"), poster: process.env.NEXT_PUBLIC_BIOGRAPHY_IMAGE_URL || founderPortraits.standing, portraitPoster: true, scenes: biographyPortraitScenes } }}>
      <div className="biography-experience biography-editorial">
        <nav aria-label="Founder page sections" className="founder-section-nav">
          <a href="#biography">Biography</a>
          <a href="#journey">The journey</a>
          <a href="#faith">Faith &amp; convictions</a>
          <a href="#method">Operating model</a>
          <a href="#pursuits">Work &amp; interests</a>
          <a href="#office">Founder&apos;s Office</a>
          <a href="#media">Media &amp; press</a>
        </nav>
        <section id="biography" className="reading reading-section biography-introduction">
          <div className="biography-intro-copy">
          <p className="biography-role">{identity.positioning}</p>
          <h2>{biography.fullName}</h2>
          <p className="ej-founder-name">{biography.professionalName}</p>
          <p>{identity.mission}</p>
          <p>{biography.professional}</p>
          <p className="ej-founder-signature">{identity.signature}</p>
          <h3>Rooted in heritage. Directed by purpose.</h3>
          <dl className="heritage-meaning">
            {biography.heritage.map(item => <div key={item.letter}><dt>{item.letter} — {item.meaning}</dt><dd>{item.description}</dd></div>)}
          </dl>
          </div>
          <figure className="biography-portrait"><Image src={founderPortraits.profile} alt="Evans Jep standing in white traditional attire" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized /></figure>
        </section>
        <section id="journey" className="reading reading-section ej-journey-section">
          <h2>The journey of becoming.</h2>
          <div className="ej-journey-composition">
          <div className="biography-journey">
            {biography.chapters.map(chapter => <section key={chapter.id} id={chapter.id} aria-labelledby={`${chapter.id}-title`}><h3 id={`${chapter.id}-title`}>{chapter.title}</h3>{chapter.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}
          </div>
          <figure className="biography-portrait biography-journey-portrait"><Image src={founderPortraits.seated} alt="Evans Jep seated in white traditional attire" fill sizes="(max-width: 800px) 90vw, 520px" unoptimized /></figure>
          </div>
        </section>
        <section id="faith" className="biography-conviction">
          <div className="biography-faith-copy">
          <h2>Faith and personal convictions.</h2>
          <p>{identity.foundation}</p>
          {biography.faith.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <Link href="/faith">Explore Faith &amp; Convictions</Link>
          </div>
          <figure className="biography-portrait"><Image src={founderPortraits.faith} alt="Evans Jep in brown traditional attire wearing a cross necklace" fill sizes="(max-width: 800px) 90vw, 520px" /></figure>
        </section>
        <section id="method" className="reading reading-section biography-method ej-method-panel">
          <h2>From understanding to operational reality.</h2>
          <p>My working method starts with purpose and ends with a system that can be understood, evaluated, maintained and improved.</p>
          <ol className="editorial-list">
            {method.map((step) => <li key={step} className="ej-biography-step">{step}</li>)}
          </ol>
          <p><Link href="/principles">Read the principles that guide this work</Link></p>
        </section>
        <section id="pursuits" className="biography-photo-chapter biography-gold">
          <div className="biography-chapter-background"><Image src={founderPortraits.heritageGold} alt="Evans Jep in golden traditional attire" fill sizes="(max-width: 50rem) 100vw, 55vw" unoptimized /></div>
          <div className="biography-photo-copy">
          <h2>Research, architecture, engineering and enterprise.</h2>
          <p>My current direction includes software and digital infrastructure, applied intelligence, knowledge systems and commercial operations. These are areas of inquiry and development, not claims of completed products or operating ventures.</p>
          <ul className="biography-pursuits-list">
            {pursuits.map(([title, description, href]) => <li key={href}><h3><Link href={href}>{title}</Link></h3><p>{description}</p></li>)}
          </ul>
          </div>
        </section>
        <section id="office" className="reading reading-section biography-office">
          <h2>Purpose expressed through institutions.</h2>
          <p>My earlier explorations in digital systems evolved into the institutional direction of PECTRAN. PECTRAN is an independent institution in development, focused on research, architecture, engineering and enterprise.</p>
          <p>The Founder’s Office connects strategic direction, institutional stewardship and professional engagement.</p>
          <Link href="/founder">Explore the detailed Founder&apos;s Office</Link>
          <p><Link href="/pectran">Discover PECTRAN</Link></p>
        </section>
        <section className="biography-photo-chapter biography-personal">
          <div className="biography-chapter-background"><Image src={founderPortraits.personal} alt="An informal portrait of Evans Jep" fill sizes="(max-width: 50rem) 100vw, 55vw" unoptimized /></div>
          <div className="biography-photo-copy">
          <h2>A life in continuous formation.</h2>
          <p>Learning, building and reflection belong together. I use this platform to share established knowledge, document the process of developing capabilities and invite thoughtful collaboration. Personal convictions and independent enterprise activity retain their own boundaries.</p>
          <ul className="editorial-list">
            <li><Link href="/my-word/2027">My Word — 2027</Link></li>
            <li><Link href="/divine-architecture">The Divine Architecture</Link></li>
            <li><Link href="/focus">Current focus</Link></li>
            <li><Link href="/books">Books &amp; Publications</Link></li>
          </ul>
          </div>
        </section>
        <section id="media" className="reading reading-section ej-media-panel">
          <h2>Media &amp; press</h2>
          <p>For professional introductions, the approved biography below can be used with attribution.</p>
          <p>{biography.professional}</p>
          <p><Link href="/media">Media information</Link></p>
          <p><Link href="/contact">Contact and enquiries</Link></p>
          <div id="official-profiles" className="ej-founder-profiles">
            <h3>Connect with Evans Jep</h3>
            <PublicProfileLinks />
          </div>
        </section>
        <section className="biography-closing ej-biography-closing"><h2>Creating lasting value and advancing God’s purpose.</h2></section>
      </div>
    </Editorial>
  );
}

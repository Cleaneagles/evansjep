import Image from "next/image";
import Link from "next/link";
import { OpeningStorePreview } from "@/components/OpeningStorePreview";
import { signatureMedia } from "@/lib/signature-media";

const selections = [
  {
    title: "Should an AI agent be allowed to act?",
    description: "Explore how authorization, scope and approval determine action.",
    href: "/engineering/agents",
    kind: "Systems laboratory",
    image: "focus.webp",
  },
  {
    title: "Turn a problem into a testable product",
    description: "Review a sample product brief before committing to a build.",
    href: "/engineering/product",
    kind: "Product development exercise",
    image: "understanding.webp",
  },
] as const;

/** Curated learning destinations, not published news or project claims. */
export function HomeEditorialSelection() {
  return (
    <section className="home-editorial-selection" aria-labelledby="home-selection-title">
      <header className="ej-selection-heading">
        <div><h2 id="home-selection-title">Explore something real.</h2><p className="ej-selection-summary">Working examples you can try, understand and build upon.</p></div>
        <Link href="/engineering">Browse the library <span aria-hidden="true">↗</span></Link>
      </header>
      <div className="ej-selection-grid">
        <article className="ej-selection-card ej-selection-feature">
          <div className="ej-selection-copy">
            <p className="ej-selection-kind">Interactive engineering template</p>
            <h3>Build an online store.</h3>
            <p>Try a real basket calculation, then explore the source and download the starter.</p>
          </div>
          <OpeningStorePreview />
          <Link className="ej-selection-action" href="/engineering/storefront">Open the full example <span aria-hidden="true">→</span></Link>
        </article>
        {selections.map(item => (
          <article className="ej-selection-card" key={item.href}>
            <Link href={item.href}>
              <div className="ej-selection-image"><Image src={signatureMedia(item.image)} alt="" fill sizes="(max-width: 50rem) 100vw, 35vw" unoptimized /></div>
              <div className="ej-selection-copy">
                <p className="ej-selection-kind">{item.kind}</p>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span className="ej-selection-action">Open example <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

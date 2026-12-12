import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = {
  ...pageMetadata(identity.name, identity.description, "/"),
  title: { absolute: identity.name },
};

export default function Home() {
  return (
    <main>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: identity.name,
          url: identity.url,
        }}
      />
      <section className="opening">
        <div className="opening-copy">
          <p className="eyebrow">{identity.name}</p>
          <h1>
            Thinking in systems.
            <br />
            <em>Building for what comes next.</em>
          </h1>
          <p className="opening-intro">{identity.description}</p>
          <Link className="primary-link" href="/thinking">
            Explore Thinking
          </Link>
        </div>
        <div className="drawing" aria-hidden="true">
          <div className="drawing-plane drawing-plane-first" />
          <div className="drawing-plane drawing-plane-second" />
          <div className="drawing-plane drawing-plane-third" />
          <div className="drawing-cross" />
        </div>
      </section>
      <section className="home-principle" aria-labelledby="guiding-principle">
        <div>
          <p className="eyebrow">Guiding principle</p>
          <h2 id="guiding-principle">{identity.principle}</h2>
        </div>
        <Link className="text-link" href="/principles">
          Read the principles
        </Link>
      </section>
    </main>
  );
}

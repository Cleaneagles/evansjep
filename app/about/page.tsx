import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("About", identity.description, "/about");

export default function About() {
  return (
    <Editorial title={identity.name} intro={identity.description}>
      <section className="reading reading-section">
        <h2>Intellectual direction</h2>
        <p>
          {identity.positioning} This platform brings together thinking on systems, engineering,
          technology and enterprise.
        </p>
        <p>
          <Link href="/thinking">Explore the topics</Link>
        </p>
      </section>
    </Editorial>
  );
}

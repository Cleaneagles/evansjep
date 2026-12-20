import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("About", identity.description, "/about");

export default function About() {
  return (
    <Editorial title={identity.name} intro={identity.description} environment={{ title: "A life devoted to purpose.", image: process.env.NEXT_PUBLIC_BIOGRAPHY_IMAGE_URL || "/photos/evans-jep-hero-enhanced.webp" }}>
      <section className="reading reading-section">
        <h2>{identity.positioning}</h2>
        <p>
          {identity.principle} {identity.foundation}
        </p>
        <p>
          This platform brings together intellectual inquiry, engineering, research, technology
          development and enterprise creation as expressions of purposeful building.
        </p>
        <p>
          <Link href="/thinking">Explore Insights</Link> ·{" "}
          <Link href="/principles">Read the principles</Link> ·{" "}
          <Link href="/media">Biography &amp; Media</Link>
        </p>
      </section>
    </Editorial>
  );
}

import { signatureMedia } from "@/lib/signature-media";
import { EditorialDistribution } from "@/components/EditorialDistribution";
import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { PublicationArchive } from "@/components/PublicationArchive";
import { pageMetadata } from "@/lib/metadata";
import { publications } from "@/lib/publications";

const description = "Systems thinking, first principles and the practice of building for the long term.";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata("Insights", description, "/thinking");

const topics = [
  {
    title: "Systems and architecture",
    description:
      "First principles, software architecture and the relationships that shape complex systems.",
  },
  {
    title: "Technology and intelligence",
    description: "Engineering, invention and the application of intelligence.",
  },
  {
    title: "Enterprise and stewardship",
    description:
      "Long-term value, institutional design and the responsibilities that come with building.",
  },
];

export default function Thinking() {
  return (
    <Editorial title="Insights" intro={description} environment={{ compact: true, title: "The pursuit of understanding.", action: { href: "#knowledge-library", label: "Explore knowledge" }, image: signatureMedia("understanding.webp", process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL) }}>
      <EditorialDistribution section="insights" />
      <section aria-labelledby="knowledge-library">
        <h2 id="knowledge-library" tabIndex={-1}>Explore the knowledge library</h2>
        <p><Link className="text-link" href="/archive">Browse the approved publication archive</Link></p>
        <ul className="editorial-list experience-directory">
          <li><h3><Link href="/research">Research</Link></h3><p>Questions, methods and reproducible experiments.</p></li>
          <li>
            <h3>
              <Link href="/engineering">Engineering Library</Link>
            </h3>
            <p>Technical concepts, systems and learning resources.</p>
          </li>
          <li>
            <h3>
              <Link href="/books">Books &amp; Publications</Link>
            </h3>
            <p>Original publications and available editions.</p>
          </li>
          <li>
            <h3>
              <Link href="/collaboration">Ideas &amp; Collaboration</Link>
            </h3>
            <p>Professional exchange and shared inquiry.</p>
          </li>
        </ul>
      </section>
      {publications.some(({ collection }) => collection === "thinking") ? (
        <PublicationArchive collection="thinking" />
      ) : (
        <section aria-labelledby="thinking-topics">
          <h2 id="thinking-topics">Topics</h2>
          <ul className="editorial-list">
            {topics.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Editorial>
  );
}

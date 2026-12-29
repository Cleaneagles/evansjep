import { signatureMedia } from "@/lib/signature-media";
import { EditorialDistribution } from "@/components/EditorialDistribution";
import { EditorialGateway } from "@/components/EditorialGateway";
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
    <Editorial title="Insights" intro={description} environment={{ compact: true, label: "Insights", title: "The pursuit of understanding.", action: { href: "#knowledge-library", label: "Explore knowledge" }, image: signatureMedia("understanding.webp", process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL) }}>
      <EditorialGateway id="knowledge-library" title="Explore the knowledge library" intro="Explore a discipline, study practical material or search the public knowledge catalogue." destinations={[
        { title: "Engineering Library", description: "Work through systems, software and engineering lessons.", href: "/engineering" },
        { title: "Research", description: "Explore research inquiries and reproducible experiments.", href: "/research" },
        { title: "Books & Publications", description: "Browse approved editions and available reading resources.", href: "/books" },
        { title: "Search the knowledge catalogue", description: "Find resources by subject, collection or title.", href: "/discover" },
        { title: "Explore the publication archive", description: "Browse approved editorial records.", href: "/archive" },
        { title: "Ideas & Collaboration", description: "Explore shared inquiry and professional collaboration.", href: "/collaboration" },
      ]} />
      <EditorialDistribution section="insights" />
      {publications.some(({ collection }) => collection === "thinking") ? (
        <PublicationArchive collection="thinking" />
      ) : (
        <section className="ej-topic-section" aria-labelledby="thinking-topics">
          <h2 id="thinking-topics" className="ej-editorial-title">Areas of thought</h2>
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

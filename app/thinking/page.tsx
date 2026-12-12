import { Editorial } from "@/components/Editorial";
import { PublicationArchive } from "@/components/PublicationArchive";
import { pageMetadata } from "@/lib/metadata";
import { publications } from "@/lib/publications";

const description = "Systems thinking, first principles and the practice of building for the long term.";

export const metadata = pageMetadata("Thinking", description, "/thinking");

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
    <Editorial title="Thinking" intro={description}>
      {publications.some(({ collection }) => collection === "thinking") ? (
        <PublicationArchive collection="thinking" />
      ) : (
        <section aria-labelledby="thinking-topics">
          <h2 className="eyebrow" id="thinking-topics">
            Topics
          </h2>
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

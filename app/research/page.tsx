import { signatureMedia } from "@/lib/signature-media";
import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { PublicationArchive } from "@/components/PublicationArchive";
import { publications } from "@/lib/publications";
import { researchInquiries } from "@/lib/research-inquiries";
import { pageMetadata } from "@/lib/metadata";

const description = "Exploring questions that lead to deeper understanding.";

export const metadata = pageMetadata("Research", description, "/research");


export default function Research() {
  return (
    <Editorial title="Research" intro={description} environment={{
      compact: true, label: "Research", title: "Beyond what is known.", action: { href: "#research-inquiries", label: "Explore areas of inquiry" },
      image: signatureMedia("understanding.webp", process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL),
    }}>
      <section className="reading" aria-labelledby="research-inquiries">
        <h2 id="research-inquiries" tabIndex={-1}>Areas of inquiry</h2>
        <p>Explore questions through reproducible instructional experiments. These resources are not claims of completed original research.</p>
        <ul className="editorial-list experience-directory">
          {researchInquiries.map((lesson) => (
            <li key={lesson.id}>
              <h3><Link href={`/engineering/${lesson.id}`}>{lesson.domain}</Link></h3>
              <p>{lesson.principle}</p>
              <p>{lesson.exercise}</p>
            </li>
          ))}
        </ul>
        <h2>Research collaboration</h2>
        <p>Discuss questions, methods and opportunities for shared investigation.</p>
        <Link className="text-link" href="/collaboration">Explore collaboration</Link>
      </section>
      <section className="reading" aria-labelledby="research-publications">
        <h2 id="research-publications">Research publications</h2>
        {publications.some((record) => record.collection === "research") ? (
          <PublicationArchive collection="research" />
        ) : (
          <p>No approved research publications have been released yet.</p>
        )}
      </section>
    </Editorial>
  );
}

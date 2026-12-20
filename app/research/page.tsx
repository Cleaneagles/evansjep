import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { lessons } from "@/lib/engineering-lessons";
import { pageMetadata } from "@/lib/metadata";

const description = "Exploring questions that lead to deeper understanding.";

export const metadata = pageMetadata("Research", description, "/research");

const domains = ["ai", "agents", "architecture", "distributed"];

export default function Research() {
  return (
    <Editorial title="Research" intro={description} environment={{
      title: "Beyond what is known.",
      image: process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL,
    }}>
      <section className="reading">
        <h2>Areas of inquiry</h2>
        <p>Explore questions through reproducible instructional experiments. These resources are not claims of completed original research.</p>
        <ul className="editorial-list">
          {lessons.filter((lesson) => domains.includes(lesson.id)).map((lesson) => (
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
    </Editorial>
  );
}

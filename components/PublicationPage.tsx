import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SaveResource } from "./LocalLibrary";
import { JsonLd } from "./JsonLd";
import { Editorial } from "./Editorial";
import { identity } from "@/lib/identity";
import { pageMetadata } from "@/lib/metadata";
import { collectionNames, publicationPath, publications, readingMinutes } from "@/lib/publications";

function getPublication(collection: string, slug: string) {
  const entry = publications.find((record) => record.collection === collection && record.slug === slug);
  if (!entry) notFound();
  return entry;
}

export function publicationMetadata(collection: string, slug: string) {
  const entry = getPublication(collection, slug);
  return {
    ...pageMetadata(entry.title, entry.description, publicationPath(entry)),
    openGraph: {
      type: "article" as const,
      title: entry.title,
      description: entry.description,
      url: new URL(publicationPath(entry), identity.url),
      publishedTime: entry.firstPublished,
      modifiedTime: entry.revised,
    },
  };
}

export function PublicationPage({ collection, slug }: { collection: string; slug: string }) {
  const entry = getPublication(collection, slug);
  const related = publications.filter((record) =>
    entry.related.some((item) => publicationPath(item) === publicationPath(record)),
  );

  return (
    <Editorial title={entry.title} intro={entry.description}>
      <article className="reading">
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": entry.collection === "research" ? "Article" : "BlogPosting",
            headline: entry.title,
            description: entry.description,
            author: { "@type": "Person", name: entry.author },
            datePublished: entry.firstPublished,
            dateModified: entry.revised,
            mainEntityOfPage: new URL(publicationPath(entry), identity.url).href,
          }}
        />
        <p className="publication-meta">
          <Link href={`/${entry.collection}`}>{collectionNames[entry.collection]}</Link>
          {" · "}
          {entry.author}
          {" · "}
          <time dateTime={entry.firstPublished}>{entry.firstPublished}</time>
          {" · "}
          {readingMinutes(entry)} min read
        </p>
        {entry.revised && (
          <p className="publication-meta">
            Revised <time dateTime={entry.revised}>{entry.revised}</time>
          </p>
        )}
        <p className="publication-meta">{entry.topics.join(" · ")}</p>
        {entry.collection === "thinking" && (
          <SaveResource
            resource={{
              id: `publication:thinking:${entry.slug}`,
              title: entry.title,
              href: publicationPath(entry),
              kind: "publication",
              progress: 0,
            }}
          />
        )}
        {entry.collection === "research" && (
          <p>
            <strong>{entry.researchStatus}</strong> · {entry.question}
          </p>
        )}
        {entry.collection === "work" && (
          <p>
            <strong>{entry.workStatus}</strong> · {entry.contribution}
          </p>
        )}
        {entry.collection === "ventures" && (
          <p>
            <strong>{entry.developmentStatus}</strong> · {entry.relationship} ·{" "}
            <a href={entry.destination}>Venture website</a>
          </p>
        )}
        {entry.sections.length > 1 && (
          <nav className="contents" aria-label="Table of contents">
            <h2>Contents</h2>
            <ol>
              {entry.sections.map(({ id, heading }) => (
                <li key={id}>
                  <a href={`#publication-${id}`}>{heading}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {entry.sections.map(({ id, heading, markdown }) => (
          <section key={id} className="reading-section">
            <h2 id={`publication-${id}`}>{heading}</h2>
            <Markdown
              skipHtml
              remarkPlugins={[remarkGfm]}
              components={{
                h1: "h3",
                h2: "h3",
                h3: "h3",
                h4: "h3",
                h5: "h3",
                h6: "h3",
                img: ({ alt }) => (alt ? <span>{alt}</span> : null),
              }}
            >
              {markdown}
            </Markdown>
          </section>
        ))}
        {entry.references.length > 0 && (
          <section className="reading-section">
            <h2>References</h2>
            <ol>
              {entry.references.map(({ label, url }) => (
                <li key={url}>
                  <a href={url}>{label}</a>
                </li>
              ))}
            </ol>
          </section>
        )}
        {related.length > 0 && (
          <section className="reading-section">
            <h2>Related publications</h2>
            <ul>
              {related.map((record) => (
                <li key={publicationPath(record)}>
                  <Link href={publicationPath(record)}>{record.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </Editorial>
  );
}

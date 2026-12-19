import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { books } from "../../../lib/books";
import { SaveResource } from "../../../components/LocalLibrary";
import styles from "../../intellectual.module.css";
type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: books().find((b) => b.slug === slug)?.title ?? "Publication not found",
    robots: { index: false, follow: false },
  };
}
export default async function BookPage({ params }: Props) {
  const slug = (await params).slug;
  const all = books(),
    book = all.find((b) => b.slug === slug);
  if (!book) notFound();
  return (
    <main className={styles.page}>
      <Link href="/books">All publications</Link>
      {book.cover && (
        <Image
          src={book.cover}
          alt={book.title + " cover"}
          width={250}
          height={360}
          style={{ objectFit: "contain", maxWidth: "100%", height: "auto" }}
        />
      )}
      <h1>{book.title}</h1>
      <p>{book.author}</p>
      <p>{book.description}</p>
      <SaveResource
        resource={{
          id: "publication:" + book.slug,
          title: book.title,
          href: "/books/" + book.slug,
          kind: "publication",
          progress: 0,
        }}
      />
      {book.authorBio && (
        <section>
          <h2>About the author</h2>
          <p>{book.authorBio}</p>
        </section>
      )}
      {book.contents.length > 0 && (
        <section>
          <h2>Contents</h2>
          <ol>
            {book.contents.map((c) => (
              <li key={c.id}>{c.title}</li>
            ))}
          </ol>
        </section>
      )}
      {book.samples.length > 0 && (
        <section>
          <h2>Read a sample</h2>
          {book.samples.map((s) => (
            <article key={s.id}>
              <h3>{s.title}</h3>
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </article>
          ))}
        </section>
      )}
      <section>
        <h2>Available editions</h2>
        {book.editions.length ? (
          <ul className={styles.directory}>
            {book.editions.map((e) => (
              <li key={e.id}>
                <h3>
                  {e.label} · {e.format.toUpperCase()}
                </h3>
                {e.access === "free" ? (
                  <a href={e.file} download>
                    Download free {e.format.toUpperCase()}
                  </a>
                ) : e.access === "complimentary" ? (
                  <>
                    <p>Requires an authorized entitlement.</p>
                    <Link href="/account">Member account</Link>
                    <p>Protected delivery is not enabled until live acceptance passes.</p>
                  </>
                ) : (
                  <p>Access unavailable.</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No approved editions.</p>
        )}
      </section>
      {book.related.length > 0 && (
        <section>
          <h2>Related publications</h2>
          <ul>
            {all
              .filter((b) => book.related.includes(b.slug))
              .map((b) => (
                <li key={b.slug}>
                  <Link href={"/books/" + b.slug}>{b.title}</Link>
                </li>
              ))}
          </ul>
        </section>
      )}
    </main>
  );
}

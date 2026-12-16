import { headers } from "next/headers";
import { configuredOrigin, editorialAvailable } from "@/lib/appwrite/server";
import { appwriteEditorial } from "@/lib/appwrite/editorial-store";
import { publicEditorial, contentKinds } from "@/lib/editorial-workflow";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "../intellectual.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editorial reading library", robots: { index: false, follow: false } };
export default async function EditorialLibrary({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string }>;
}) {
  const origin = configuredOrigin();
  const localHost = origin && (await headers()).get("host") === new URL(origin).host;
  const records =
    localHost && editorialAvailable()
      ? await appwriteEditorial()
          .list()
          .then((r) => publicEditorial(r))
          .catch(() => null)
      : null;
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const kind = typeof params.kind === "string" ? params.kind : "";
  const visible = records?.filter(
    (r) =>
      (!kind || r.kind === kind) &&
      [r.slug, r.title, r.summary, r.author, ...r.topics, ...r.scripture]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <main className={styles.page}>
      <h1>Editorial reading library</h1>
      {records !== null && (
        <form method="get" className="workspace-form">
          <label>
            Search approved records
            <input name="q" type="search" defaultValue={query} />
          </label>
          <label>
            Content type
            <select name="kind" defaultValue={kind}>
              <option value="">All content</option>
              {contentKinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <button type="submit">Search</button>
        </form>
      )}
      {records === null ? (
        <p>The independently reviewed editorial reading service is not available.</p>
      ) : visible?.length === 0 ? (
        <p>No matching published editorial records.</p>
      ) : (
        visible?.map((r) => (
          <article key={r.slug} id={r.slug} className="workspace-preview">
            <p>
              {r.kind} · {r.classification}
            </p>
            <h2>{r.title}</h2>
            <p>
              {r.author} · {r.publishAt.slice(0, 10)}
            </p>
            <p>{r.summary}</p>
            <Markdown skipHtml remarkPlugins={[remarkGfm]} disallowedElements={["img"]}>
              {r.body}
            </Markdown>
            {r.scripture.length > 0 && <p>Scripture references: {r.scripture.join("; ")}</p>}
            {r.references.length > 0 && (
              <ul>
                {r.references.map((x) => (
                  <li key={x.url + x.title}>
                    <a href={x.url}>{x.title}</a>
                  </li>
                ))}
              </ul>
            )}
            {r.related.filter((s) => records.some((item) => item.slug === s)).length > 0 && (
              <ul>
                {r.related
                  .filter((s) => records.some((item) => item.slug === s))
                  .map((s) => (
                    <li key={s}>
                      <a href={`/editorial-library?q=${encodeURIComponent(s)}#${s}`}>
                        {records.find((item) => item.slug === s)?.title}
                      </a>
                    </li>
                  ))}
              </ul>
            )}
          </article>
        ))
      )}
    </main>
  );
}

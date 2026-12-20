import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { lessons } from "@/lib/engineering-lessons";
import { publications, publicationPath } from "@/lib/publications";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Discover", "Search public learning resources and approved publications.", "/discover");

const records = [
  ...lessons.map(l => ({ title: l.title, description: l.principle, category: l.domain, href: `/engineering/${l.id}` })),
  ...publications.map(p => ({ title: p.title, description: p.description, category: p.topics.join(" "), href: publicationPath(p) })),
  { title: "The Divine Architecture", description: "Scripture reading, human development and stewardship.", category: "Faith", href: "/divine-architecture" },
  { title: "Research", description: "Questions and reproducible instructional experiments.", category: "Research", href: "/research" },
  { title: "Books & Publications", description: "Approved editions and reading material.", category: "Publishing", href: "/books" },
];

export default async function Discover({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 160) : "";
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = records.filter(r => terms.every(t => `${r.title} ${r.description} ${r.category}`.toLowerCase().includes(t)));
  return (
    <Editorial title="Discover" intro="Explore public knowledge across engineering, research, publishing and Scripture.">
      <form action="/discover" method="get">
        <label htmlFor="knowledge-query">Search knowledge</label>
        <input id="knowledge-query" name="q" defaultValue={query} maxLength={160} type="search" />
        <button type="submit">Search</button>
      </form>
      <p role="status">{results.length} resources found.</p>
      <ul className="editorial-list">
        {results.map(r => <li key={r.href}><h2><Link href={r.href}>{r.title}</Link></h2><p>{r.description}</p><small>{r.category}</small></li>)}
      </ul>
      {!results.length && <p>Try a broader term, such as architecture or intelligence.</p>}
    </Editorial>
  );
}

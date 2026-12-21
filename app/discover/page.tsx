import { researchInquiries } from "@/lib/research-inquiries";
import Link from "next/link";
import { books } from "@/lib/books";
import { readingRecords } from "@/lib/divine-architecture/reading";
import { Editorial } from "@/components/Editorial";
import { lessons } from "@/lib/engineering-lessons";
import { publications, publicationPath } from "@/lib/publications";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Discover", "Search public learning resources and approved publications.", "/discover");

export const dynamic = "force-dynamic";

const sources = [
  { value: "all", label: "All resources" },
  { value: "engineering", label: "Engineering" },
  { value: "publications", label: "Publications" },
  { value: "scripture", label: "Scripture" },
  { value: "research", label: "Research" },
  { value: "platform", label: "Platform destinations" },
] as const;

type Source = Exclude<(typeof sources)[number]["value"], "all">;
type Resource = { title: string; description: string; category: string; href: string; source: Source };

const records: Resource[] = [
  ...[
    ["About", "Personal identity and life journey", "/about"],
    ["Enterprise ecosystem", "Institutional direction and approved venture records", "/enterprise"],
    ["Impact & Legacy", "Documented contributions and long-term aspirations", "/impact"],
    ["Learning Journeys", "Structured technical learning", "/journeys"],
    ["Living Knowledge Archive", "Approved public records", "/archive"],
    ["Founder’s Office", "Strategic direction and professional engagement", "/founder"],
    ["Intelligence Atlas", "Connected knowledge pathways", "/atlas"],
    ["Faith & Convictions", "Personal biblical foundations and declarations", "/faith"],
    ["PECTRAN", "Independent enterprise introduction", "/pectran"],
    ["My Library", "Personal learning workspace", "/my-library"],
    ["The Forum", "Intellectual exchange", "/community"],
    ["Current focus", "Areas of inquiry and development", "/focus"],
    ["Collaboration", "Professional engagement", "/collaboration"],
  ].map<Resource>(([title, description, href]) => ({ title, description, href, category: "Platform destination", source: "platform" })),
  ...lessons.map<Resource>(l => ({ title: l.title, description: l.principle, category: l.domain, source: "engineering", href: `/engineering/${l.id}` })),
  ...publications.map<Resource>(p => ({ title: p.title, description: p.description, category: p.topics.join(" "), source: p.collection === "research" ? "research" : "publications", href: publicationPath(p) })),
  { title: "The Divine Architecture", description: "Scripture reading, human development and stewardship.", category: "Faith", source: "scripture", href: "/divine-architecture" },
  { title: "Research", description: "Questions and reproducible instructional experiments.", category: "Research", source: "research", href: "/research" },
  { title: "Books & Publications", description: "Approved editions and reading material.", category: "Publishing", source: "publications", href: "/books" },
];

export default async function Discover({ searchParams }: { searchParams: Promise<{ q?: string | string[]; source?: string | string[] }> }) {
  const { q, source } = await searchParams;
  const selected = sources.find(option => option.value === source)?.value ?? "all";
  const query = typeof q === "string" ? q.trim().slice(0, 160) : "";
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const publicRecords: Resource[] = [
    ...records,
    ...(selected === "research" ? researchInquiries : []).map<Resource>((lesson) => ({
      title: lesson.domain,
      description: `Instructional inquiry — ${lesson.exercise}`,
      category: "Research exercises",
      source: "research",
      href: `/engineering/${lesson.id}`,
    })),
    ...books().map<Resource>(b => ({ title: b.title, description: b.description, category: ["Publication", ...b.topics].join(" "), source: "publications", href: `/books/${b.slug}` })),
    ...readingRecords.map<Resource>(r => ({ title: r.title, description: `${r.reference} — ${r.kind === "Study topic" ? "Study prompt awaiting editorial review" : "Scripture reading reference"}`, category: `Scripture ${r.kind}`, source: "scripture", href: r.href })),
  ];
  const results = publicRecords.filter(r => (selected === "all" || r.source === selected) && terms.every(t => `${r.title} ${r.description} ${r.category}`.toLowerCase().includes(t)));
  return (
    <Editorial title="Discover" intro="Explore public knowledge across engineering, research, publishing and Scripture.">
      <Link className="text-link" href="/atlas">Explore the Intelligence Atlas</Link>
      <form className="knowledge-search" key={`${query}:${selected}`} action="/discover" method="get">
        <label htmlFor="knowledge-query">Search knowledge</label>
        <input id="knowledge-query" name="q" defaultValue={query} maxLength={160} type="search" />
        <label htmlFor="knowledge-source">Resource type</label>
        <select id="knowledge-source" name="source" defaultValue={selected}>
          {sources.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <button type="submit">Search</button>
        <Link href="/discover">Clear search</Link>
      </form>
      <p>Public learning materials and approved publication metadata only. Scripture references and study prompts are not approved theological interpretations.</p>
      <p role="status">{results.length} resources found.</p>
      <ul className="editorial-list knowledge-results">
        {results.map(r => <li key={`${r.href}:${r.title}:${r.description}`}><h2><Link href={r.href}>{r.title}</Link></h2><p>{r.description}</p><small>{r.category}</small></li>)}
      </ul>
      {!results.length && <p>Try a broader term, such as architecture or intelligence, or select another resource type.</p>}
    </Editorial>
  );
}

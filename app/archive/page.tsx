import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { KnowledgeDirectory } from "@/components/KnowledgeDirectory";
import { approvedKnowledge } from "@/lib/knowledge-index";
import { readKnowledgeFilters } from "@/lib/knowledge-search";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata("Living Knowledge Archive", "Explore approved public records and existing knowledge collections.", "/archive");

const destinations = [
  { title: "Personal identity", href: "/about", description: "Personal background and public identity." },
  { title: "Faith and convictions", href: "/faith", description: "Biblical knowledge, declarations and spiritual writings." },
  { title: "Engineering and learning", href: "/engineering", description: "Instructional lessons and practical experiments." },
  { title: "Enterprise", href: "/pectran", description: "Independent institutional introduction." },
  { title: "Books and publications", href: "/books", description: "Available publication catalogue." },
];

export default async function Archive({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const records = approvedKnowledge();
  const requested = readKnowledgeFilters(await searchParams);
  const filters = { ...requested, source: requested.source === "research" || requested.source === "publications" ? requested.source : "all" as const };
  return (
    <Editorial title="Living Knowledge Archive" intro="A connected record of approved writings, research and public knowledge.">
      <Link className="text-link" href="/discover">Search the knowledge library</Link>
      <section aria-labelledby="archive-records">
        <h2 id="archive-records">Approved publications</h2>
        <p>{records.length} approved records, including books and publications. Drafts and private material are not included.</p>
        <KnowledgeDirectory records={records} filters={filters} path="/archive" />
      </section>
      <section aria-labelledby="archive-collections">
        <h2 id="archive-collections">Explore related public collections</h2>
        <ul className="editorial-list">
          {destinations.map(item => <li key={item.href}><h3><Link href={item.href}>{item.title}</Link></h3><p>{item.description}</p></li>)}
        </ul>
      </section>
    </Editorial>
  );
}

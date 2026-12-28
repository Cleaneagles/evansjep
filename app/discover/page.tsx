import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { KnowledgeDirectory } from "@/components/KnowledgeDirectory";
import { publicKnowledge } from "@/lib/knowledge-index";
import { readKnowledgeFilters } from "@/lib/knowledge-search";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Discover", "Search public learning resources and approved publications.", "/discover");
export const dynamic = "force-dynamic";

export default async function Discover({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = readKnowledgeFilters(await searchParams);
  return (
    <Editorial title="Discover" intro="Explore public knowledge across engineering, research, publishing and Scripture.">
      <nav className="knowledge-destinations" aria-label="Knowledge destinations">
        <Link href="/archive">Approved publication archive</Link>
        <Link href="/atlas">Explore the Intelligence Atlas</Link>
        <Link href="/journeys">Learning journeys</Link>
      </nav>
      <p>Public learning materials and approved publication metadata only. Scripture references and study prompts are not approved theological interpretations.</p>
      <KnowledgeDirectory records={publicKnowledge()} filters={filters} path="/discover" />
    </Editorial>
  );
}

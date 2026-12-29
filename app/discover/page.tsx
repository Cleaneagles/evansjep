import Link from "next/link";
import { EditorialGateway } from "@/components/EditorialGateway";
import { Editorial } from "@/components/Editorial";
import { KnowledgeDirectory } from "@/components/KnowledgeDirectory";
import { publicKnowledge } from "@/lib/knowledge-index";
import { readKnowledgeFilters } from "@/lib/knowledge-search";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Discover", "Search public learning resources and approved publications.", "/discover");
export const dynamic = "force-dynamic";

export default async function Discover({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = readKnowledgeFilters(await searchParams, "professional");
  return (
    <Editorial title="Discover" intro="Find technical learning, research, published ideas and practical opportunities.">
      <nav className="knowledge-destinations" aria-label="Knowledge destinations">
        <Link href="/start">Find your starting point</Link>
        <Link href="/studio">Practice Studio</Link>
        <Link href="/services">Explore project services</Link>
        <Link href="/archive">Approved publication archive</Link>
        <Link href="/atlas">Explore the Intelligence Atlas</Link>
        <Link href="/journeys">Learning journeys</Link>
      </nav>
      <p>Search public learning materials, approved publication metadata and registered platform destinations.</p>
      {(filters.source === "scripture" || filters.source === "all") && <p>Scripture references and study prompts are not approved theological interpretations.</p>}
      <KnowledgeDirectory records={publicKnowledge()} filters={filters} path="/discover" />
      <EditorialGateway id="discover-goals" title="Find your next step." intro="Choose a useful starting point for what you want to learn or create." destinations={[
        { title: "Build technical foundations", description: "Follow structured lessons and apply what you learn through exercises.", href: "/start/skills" },
        { title: "Plan a digital product", description: "Explore the relationship between a problem, requirements and product decisions.", href: "/start/product" },
        { title: "Explore a business idea", description: "Prepare an opportunity for thoughtful collaboration.", href: "/start/business" },
        { title: "Prepare an organizational project", description: "Describe the purpose and requirements of a digital initiative.", href: "/start/organization" },
      ]} />
    </Editorial>
  );
}

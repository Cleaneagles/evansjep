import Link from "next/link";
import { AtlasMap } from "./atlas-map";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Intelligence Atlas", "Explore connected public knowledge and learning pathways.", "/atlas");

const pathways = [
  { title: "Systems and understanding", description: "Explore systems reasoning through technical instruction and research exercises.", links: [{ href: "/engineering/architecture", label: "Systems architecture" }, { href: "/research", label: "Research inquiries" }, { href: "/thinking", label: "Insights" }] },
  { title: "Scripture and stewardship", description: "Explore foundational Scripture reading and the responsibilities of purposeful creation.", links: [{ href: "/divine-architecture/creation", label: "Genesis foundation" }, { href: "/divine-architecture/pillars", label: "Human development pillars" }, { href: "/principles", label: "Principles" }] },
  { title: "Knowledge and practice", description: "Connect public reading, technical learning and professional exchange.", links: [{ href: "/books", label: "Books and publications" }, { href: "/engineering", label: "Engineering Library" }, { href: "/collaboration", label: "Ideas and collaboration" }] },
];

export default function Atlas() {
  return (
    <Editorial title="Intelligence Atlas" intro="Discover relationships between knowledge, understanding and purposeful practice.">
      <p>These thematic pathways are navigation guides, not claims of original research or approved theological interpretations.</p>
      <Link className="text-link" href="/discover">Search public knowledge</Link>
      <AtlasMap pathways={pathways} />
      <p><Link className="text-link" href="/journeys">Explore structured learning journeys</Link></p>
      <p><Link className="text-link" href="/archive">Explore the Living Knowledge Archive</Link></p>
      <h2>All pathways</h2>
      <ul className="editorial-list">
        {pathways.map((pathway) => (
          <li key={pathway.title}>
            <h2>{pathway.title}</h2>
            <p>{pathway.description}</p>
            <ul>
              {pathway.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
            </ul>
          </li>
        ))}
      </ul>
    </Editorial>
  );
}

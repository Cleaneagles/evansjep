import Link from "next/link";
import { knowledgeHref, resourceSorts, resourceSources, searchKnowledge, type KnowledgeFilters, type KnowledgeResource } from "@/lib/knowledge-search";

const kinds: Record<KnowledgeResource["kind"], string> = {
  publication: "Approved publication",
  book: "Approved book",
  lesson: "Instructional lesson",
  inquiry: "Instructional inquiry",
  scripture: "Scripture reading resource",
  destination: "Platform destination",
};

export function KnowledgeDirectory({ records, filters, path }: {
  records: readonly KnowledgeResource[];
  filters: KnowledgeFilters;
  path: "/discover" | "/archive";
}) {
  const result = searchKnowledge(records, filters);
  const archive = path === "/archive";
  return (
    <section className="knowledge-directory" aria-label={archive ? "Approved records" : "Knowledge search and results"}>
      <form className="knowledge-search knowledge-directory-search" key={`${filters.q}:${filters.source}:${filters.sort}`} action={path} method="get">
        <div className="knowledge-field knowledge-query-field">
          <label htmlFor="knowledge-query">{archive ? "Search approved records" : "Search knowledge"}</label>
          <input id="knowledge-query" name="q" defaultValue={filters.q} maxLength={160} type="search" placeholder="Title, author, topic or keyword" />
        </div>
        <div className="knowledge-field">
          <label htmlFor="knowledge-source">Resource type</label>
          <select id="knowledge-source" name="source" defaultValue={filters.source}>
            {resourceSources.filter(option => !archive || ["all", "publications", "research"].includes(option.value)).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="knowledge-field">
          <label htmlFor="knowledge-sort">Sort by</label>
          <select id="knowledge-sort" name="sort" defaultValue={filters.sort}>
            {resourceSorts.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="knowledge-actions">
          <button type="submit">Search</button>
          <Link href={path}>Clear search</Link>
        </div>
      </form>
      <p role="status">{result.total} resources found.</p>
      {result.entries.length > 0 ? (
        <>
          <ul className="editorial-list knowledge-results knowledge-directory-results">
            {result.entries.map(record => (
              <li key={record.id}>
                <small>{kinds[record.kind]} · {record.category}</small>
                <h2><Link href={record.href}>{record.title}</Link></h2>
                <p>{record.description}</p>
                {(record.author || record.date) && <p className="publication-meta">{record.author}{record.author && record.date ? " · " : ""}{record.date && <time dateTime={record.date}>{record.date}</time>}</p>}
              </li>
            ))}
          </ul>
          {result.pages > 1 && (
            <nav className="knowledge-pagination" aria-label="Search results pages">
              {result.page > 1 ? <Link href={knowledgeHref(path, filters, result.page - 1)} rel="prev">Previous</Link> : <span />}
              <span>Page {result.page} of {result.pages}</span>
              {result.page < result.pages ? <Link href={knowledgeHref(path, filters, result.page + 1)} rel="next">Next</Link> : <span />}
            </nav>
          )}
        </>
      ) : <p className="knowledge-empty">{archive && records.length === 0 ? "No approved publication records have been released yet." : "Try a broader term, such as architecture or intelligence, or select another resource type."}</p>}
    </section>
  );
}

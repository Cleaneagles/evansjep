export const resourceSources = [
  { value: "professional", label: "Professional resources" },
  { value: "all", label: "All collections" },
  { value: "engineering", label: "Engineering" },
  { value: "publications", label: "Publications" },
  { value: "scripture", label: "Faith & Scripture" },
  { value: "research", label: "Research" },
  { value: "platform", label: "Platform destinations" },
] as const;

export const resourceSorts = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest publications" },
  { value: "title", label: "Title A–Z" },
] as const;

export type KnowledgeResource = {
  id: string;
  title: string;
  description: string;
  category: string;
  href: string;
  source: Exclude<(typeof resourceSources)[number]["value"], "all" | "professional">;
  kind: "publication" | "book" | "lesson" | "inquiry" | "scripture" | "destination";
  author?: string;
  topics?: readonly string[];
  date?: string;
};
type Params = Record<string, string | string[] | undefined>;
export type KnowledgeFilters = {
  q: string;
  source: (typeof resourceSources)[number]["value"];
  sort: (typeof resourceSorts)[number]["value"];
  page: number;
};

export function readKnowledgeFilters(params: Params, defaultSource: KnowledgeFilters["source"] = "all"): KnowledgeFilters {
  return {
    q: typeof params.q === "string" ? params.q.trim().slice(0, 160) : "",
    source: resourceSources.find(option => option.value === params.source)?.value ?? defaultSource,
    sort: resourceSorts.find(option => option.value === params.sort)?.value ?? "relevance",
    page: typeof params.page === "string" && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1,
  };
}

function fold(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

export function searchKnowledge(records: readonly KnowledgeResource[], filters: KnowledgeFilters) {
  const query = fold(filters.q);
  const terms = [...new Set(query.split(/\s+/u).filter(Boolean))];
  const matches = records.flatMap(record => {
    if (filters.source === "professional") {
      if (record.source === "scripture") return [];
    } else if (filters.source !== "all" && record.source !== filters.source &&
      !(filters.source === "publications" && (record.kind === "publication" || record.kind === "book"))) return [];
    const title = fold(record.title);
    const metadata = fold([record.category, record.author ?? "", ...(record.topics ?? [])].join(" "));
    const description = fold(record.description);
    if (!terms.every(term => title.includes(term) || metadata.includes(term) || description.includes(term))) return [];
    const score = (query && title === query ? 100 : 0) + terms.reduce((value, term) =>
      value + (title.includes(term) ? 8 : 0) + (metadata.includes(term) ? 4 : 0) + (description.includes(term) ? 1 : 0), 0);
    return [{ record, score }];
  });
  matches.sort((a, b) => {
    if (filters.sort === "newest") {
      const dateOrder = (b.record.date ?? "").localeCompare(a.record.date ?? "");
      if (dateOrder) return dateOrder;
    }
    if (filters.sort === "relevance" && a.score !== b.score) return b.score - a.score;
    return a.record.title.localeCompare(b.record.title, "en") || a.record.id.localeCompare(b.record.id, "en");
  });
  const total = matches.length;
  const size = 12;
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(filters.page, pages);
  return { total, pages, page, entries: matches.slice((page - 1) * size, page * size).map(item => item.record) };
}

export function knowledgeHref(path: "/discover" | "/archive", filters: KnowledgeFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.source !== (path === "/discover" ? "professional" : "all")) params.set("source", filters.source);
  if (filters.sort !== "relevance") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

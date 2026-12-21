export const LOCAL_LIBRARY_KEY = "ej.library.v1";
export const LOCAL_LIBRARY_LIMIT = 250;
export type SavedResource = {
  id: string;
  title: string;
  href: string;
  kind: "publication" | "engineering" | "scripture" | "discussion";
  progress: number;
};
export const emptyLibrary: readonly SavedResource[] = [];
const kinds = ["publication", "engineering", "scripture", "discussion"];
export function parseLibrary(raw: string | null): SavedResource[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return [];
    const ids = new Set<string>();
    return value
      .filter((v): v is SavedResource => {
        if (
          !v ||
          typeof v !== "object" ||
          typeof v.id !== "string" ||
          !/^[a-z0-9:._-]{1,121}$/.test(v.id) ||
          ids.has(v.id) ||
          typeof v.title !== "string" ||
          v.title.length > 180 ||
          typeof v.href !== "string" ||
          !/^\/(books|engineering|thinking|research|journal|work|ventures|divine-architecture|community)(\/[a-z0-9-]+)*$/.test(
            v.href,
          ) ||
          !kinds.includes(v.kind) ||
          !Number.isInteger(v.progress) ||
          v.progress < 0 ||
          v.progress > 100
        )
          return false;
        ids.add(v.id);
        return true;
      })
      .slice(0, LOCAL_LIBRARY_LIMIT)
      .map(({ id, title, href, kind, progress }) => ({ id, title, href, kind, progress }));
  } catch {
    return [];
  }
}
export function toggleResource(
  items: readonly SavedResource[],
  resource: SavedResource,
): SavedResource[] {
  if (items.some((item) => item.id === resource.id))
    return items.filter((item) => item.id !== resource.id);
  return parseLibrary(JSON.stringify([...items, resource]));
}
export function updateProgress(
  items: readonly SavedResource[],
  id: string,
  progress: number,
): SavedResource[] {
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) return [...items];
  return items.map((item) => (item.id === id ? { ...item, progress } : item));
}

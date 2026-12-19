import type { MetadataRoute } from "next";
import { identity } from "@/lib/identity";
import { publicationPath, publications } from "@/lib/publications";

export default function sitemap(): MetadataRoute.Sitemap {
  const sections = [
    ...new Set([
      "/",
      "/about",
      "/media",
      "/thinking",
      "/principles",
      "/contact",
      "/privacy",
      "/accessibility",
      ...publications.map(({ collection }) => `/${collection}`),
    ]),
  ];
  return [
    ...sections.map((path) => ({ url: new URL(path, identity.url).href })),
    ...publications.map((entry) => ({
      url: new URL(publicationPath(entry), identity.url).href,
      lastModified: entry.revised ?? entry.firstPublished,
    })),
  ];
}

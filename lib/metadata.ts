import type { Metadata } from "next";
import { canIndex, identity } from "./identity";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const canonical = new URL(path, identity.url);
  return {
    title,
    description,
    alternates: { canonical, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { title, description, url: canonical, type: "website", siteName: identity.name },
    robots: { index: canIndex, follow: canIndex },
  };
}

export function structuredData(value: object) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

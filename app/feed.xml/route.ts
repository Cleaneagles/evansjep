import { identity } from "@/lib/identity";
import { publicationPath, publications } from "@/lib/publications";

export const dynamic = "force-static";

function xml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function GET() {
  const items = publications.map((record) => {
    const url = xml(new URL(publicationPath(record), identity.url).href);
    return `<item><title>${xml(record.title)}</title><link>${url}</link><guid>${url}</guid><description>${xml(record.description)}</description><pubDate>${new Date(record.firstPublished).toUTCString()}</pubDate></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(identity.name)}</title><link>${identity.url}</link><description>${xml(identity.description)}</description>${items.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}

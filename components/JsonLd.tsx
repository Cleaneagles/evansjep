import { structuredData } from "@/lib/metadata";

export function JsonLd({ value }: { value: object }) {
  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON serialization escapes HTML opening delimiters.
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(value) }} />
  );
}

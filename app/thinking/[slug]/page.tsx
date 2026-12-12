import { PublicationPage, publicationMetadata } from "@/components/PublicationPage";
import { publications } from "@/lib/publications";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publications
    .filter(({ collection }) => collection === "thinking")
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return publicationMetadata("thinking", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <PublicationPage collection="thinking" slug={(await params).slug} />;
}

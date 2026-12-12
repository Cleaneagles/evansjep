import { PublicationPage, publicationMetadata } from "@/components/PublicationPage";
import { publications } from "@/lib/publications";

type Props = { params: Promise<{ collection: string; slug: string }> };

export function generateStaticParams() {
  return publications
    .filter(({ collection }) => collection !== "thinking")
    .map(({ collection, slug }) => ({ collection, slug }));
}

export async function generateMetadata({ params }: Props) {
  const { collection, slug } = await params;
  return publicationMetadata(collection, slug);
}

export default async function Page({ params }: Props) {
  return <PublicationPage {...(await params)} />;
}

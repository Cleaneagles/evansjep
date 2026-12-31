import Link from "next/link";
import { notFound } from "next/navigation";
import { RoadmapPlanner } from "@/components/RoadmapPlanner";
import { serviceForRoadmap } from "@/lib/professional-services";
import { pageMetadata } from "@/lib/metadata";
import { identity } from "@/lib/identity";
import { findStartingPoint, startingPoints } from "@/lib/starting-points";
import styles from "../start.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return startingPoints.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const point = findStartingPoint((await params).id);
  if (!point) notFound();
  return pageMetadata(point.title, point.introduction, `/start/${point.id}`);
}

export default async function StartingPointPage({ params }: Props) {
  const point = findStartingPoint((await params).id);
  if (!point) notFound();
  const service = serviceForRoadmap(point.id);
  return (
    <main className={styles.page}>
      <header className={styles.opening}>
        <Link href="/start" className={styles.back}>All starting points</Link>
        <h1>{point.title}</h1>
        <p>{point.introduction}</p>
        {point.id === "website" && <Link href="/templates">Explore the Website Launch Kit</Link>}
        {point.id === "business" && <Link href="/products/business-launch-kit">Open the Business Launch Kit</Link>}
        {point.id === "business" && <Link href="/products/commerce-launch-kit">Build a working product catalogue</Link>}
        {point.id === "business" && <Link href="/products/marketing-launch-kit">Plan a marketing campaign and content schedule</Link>}
        {(point.id === "website" || point.id === "business") && <Link href="/products/brand-identity-kit">Create your brand identity</Link>}
      </header>
      <RoadmapPlanner key={point.id} point={point} origin={identity.url} serviceHref={service ? `/services/${service.id}` : undefined} />
    </main>
  );
}

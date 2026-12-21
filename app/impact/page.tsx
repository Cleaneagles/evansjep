import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { publications, publicationPath } from "@/lib/publications";

export const metadata = pageMetadata("Impact & Legacy", "Long-term aspirations and approved contribution records.", "/impact");

export default function Impact() {
  const records = publications.filter(record => record.collection === "work");
  return (
    <Editorial title="Impact & Legacy" intro="Stewardship, contribution and a generational outlook.">
      <section className="reading reading-section">
        <h2>Long-term aspirations</h2>
        <p>Creating lasting value through knowledge, responsible enterprise and the development of human capability. These are aspirations, not measured outcomes.</p>
        <h2>Documented contributions</h2>
        {records.length === 0 ? <p>No approved contribution records have been published yet.</p> : (
          <ul className="editorial-list">{records.map(record => <li key={publicationPath(record)}><h3><Link href={publicationPath(record)}>{record.title}</Link></h3><p>{record.contribution}</p><p>Recorded development stage: {record.workStatus}</p></li>)}</ul>
        )}
        <p>Publication approval does not constitute independent verification of societal impact.</p>
        <Link href="/archive">Explore the public archive</Link>
        <p><Link href="/about">Personal identity and purpose</Link></p>
      </section>
    </Editorial>
  );
}

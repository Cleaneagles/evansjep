import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { publications, publicationPath } from "@/lib/publications";

export const metadata = pageMetadata("Enterprise ecosystem", "Independent institutional direction and approved venture records.", "/enterprise");

export default function Enterprise() {
  const ventures = publications.filter(record => record.collection === "ventures");
  return (
    <Editorial title="Enterprise ecosystem" intro="Institutional development, responsible entrepreneurship and long-term value.">
      <section className="reading reading-section">
        <h2>Institutional direction</h2>
        <p>PECTRAN is an independent institutional expression of research, architecture, engineering and enterprise creation.</p>
        <Link href="/pectran">Explore PECTRAN</Link>
        <h2>Approved venture records</h2>
        {ventures.length === 0 ? <p>No approved venture records have been published. This is not a claim of an operating portfolio.</p> : (
          <ul className="editorial-list">{ventures.map(record => <li key={publicationPath(record)}><h3><Link href={publicationPath(record)}>{record.title}</Link></h3><p>{record.description}</p><p>{record.developmentStatus} · {record.relationship}</p></li>)}</ul>
        )}
        <h2>Professional collaboration</h2>
        <p>Explore shared inquiry and development opportunities without implying existing partnerships or investment commitments.</p>
        <Link href="/collaboration">Explore collaboration</Link>
        <p><Link href="/founder">Return to the Founder&apos;s Office</Link></p>
      </section>
    </Editorial>
  );
}

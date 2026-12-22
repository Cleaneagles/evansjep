import Link from "next/link";
import { Editorial } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";
import { publications, publicationPath, collectionNames } from "@/lib/publications";

export const metadata = pageMetadata("Living Knowledge Archive", "Explore approved public records and existing knowledge collections.", "/archive");

const destinations = [
  { title: "Personal identity", href: "/about", description: "Personal background and public identity." },
  { title: "Faith and convictions", href: "/faith", description: "Biblical knowledge, declarations and spiritual writings." },
  { title: "Engineering and learning", href: "/engineering", description: "Instructional lessons and practical experiments." },
  { title: "Enterprise", href: "/pectran", description: "Independent institutional introduction." },
  { title: "Books and publications", href: "/books", description: "Available publication catalogue." },
];

export default function Archive() {
  return (
    <Editorial title="Living Knowledge Archive" intro="A connected record of approved writings, research and public knowledge.">
      <Link className="text-link" href="/discover">Search the knowledge library</Link>
      <section aria-labelledby="archive-records">
        <h2 id="archive-records">Approved publications</h2>
        <p>{publications.length} approved records. Drafts and private material are not included.</p>
        {publications.length === 0 && <p>No approved publication records have been released yet.</p>}
        {publications.length > 0 && Object.entries(collectionNames).map(([collection, label]) => {
          const entries = publications.filter(record => record.collection === collection);
          return (
            <section key={collection} className="reading-section">
              <h3>{label} ({entries.length})</h3>
              {entries.length === 0 ? <p>No approved records in this collection.</p> : (
                <ul className="editorial-list">
                  {entries.map(record => (
                    <li key={publicationPath(record)}>
                      <h4><Link href={publicationPath(record)}>{record.title}</Link></h4>
                      <p>{record.description}</p>
                      <small>{record.author} · <time dateTime={record.firstPublished}>{record.firstPublished}</time>{record.revised && <> · Revised <time dateTime={record.revised}>{record.revised}</time></>}</small>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </section>
      <section aria-labelledby="archive-collections">
        <h2 id="archive-collections">Explore related public collections</h2>
        <ul className="editorial-list">
          {destinations.map(item => <li key={item.href}><h3><Link href={item.href}>{item.title}</Link></h3><p>{item.description}</p></li>)}
        </ul>
      </section>
    </Editorial>
  );
}

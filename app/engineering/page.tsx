import Link from "next/link";
import { engineeringResources } from "../../lib/engineering-resources";
import styles from "../intellectual.module.css";
export const metadata = { title: "Engineering Library | Evans Jep", robots: {index:false,follow:false} };
export default function EngineeringLibrary() {
 return <main className={styles.page}>
  <h1>Engineering Library</h1>
  <p>Explore the principles behind technology, systems and purposeful creation.</p>
  <section aria-labelledby="domains"><h2 id="domains">Areas of inquiry</h2>
   <ul className={styles.directory}>{engineeringResources.map(resource=><li key={resource.domain}><h2>{resource.domain}</h2><p>{resource.description}</p><a href={resource.url}>{resource.title} ↗</a></li>)}</ul>
   <p>These external resources provide starting points for independent learning. Original technical publications will be added following editorial review.</p>
  </section>
  <Link href="/thinking">Explore Thinking</Link>
 </main>;
}

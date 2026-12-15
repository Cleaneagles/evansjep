import Link from "next/link";
import { knowledgeDomains } from "../../lib/intellectual-platform";
import styles from "../intellectual.module.css";
export const metadata = { title: "Engineering Library | Evans Jep", robots: {index:false,follow:false} };
export default function EngineeringLibrary() {
 return <main className={styles.page}>
  <h1>Engineering Library</h1>
  <p>Explore the principles behind technology, systems and purposeful creation.</p>
  <section aria-labelledby="domains"><h2 id="domains">Areas of inquiry</h2>
   <ul className={styles.directory}>{knowledgeDomains.map(domain=><li key={domain}>{domain}</li>)}</ul>
   <p>These are planned learning domains. Reviewed technical publications will be added as they become available.</p>
  </section>
  <Link href="/thinking">Explore Thinking</Link>
 </main>;
}

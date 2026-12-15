import Link from "next/link";
import { collaborationCategories } from "../../lib/intellectual-platform";
import styles from "../intellectual.module.css";
export const metadata={title:"Ideas & Collaboration | Evans Jep",robots:{index:false,follow:false}};
export default function CollaborationPage(){
 return <main className={styles.page}><h1>Ideas &amp; Collaboration</h1><p>Explore opportunities for intellectual exchange and purposeful creation.</p>
 <ul className={styles.directory}>{collaborationCategories.map(category=><li key={category}>{category}</li>)}</ul>
 <p>Dedicated submission and review workflows are not yet available. Do not send confidential information or trade secrets.</p>
 <Link href="/contact">Professional correspondence</Link></main>;
}

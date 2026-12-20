import { EnvironmentHero } from "@/components/EnvironmentHero";
import Link from "next/link";
import { pathways } from "../../lib/collaboration";
import styles from "../intellectual.module.css";
export const metadata={title:"Ideas & Collaboration",robots:{index:false,follow:false}};
export default function CollaborationPage(){
 return <main className={styles.page}><EnvironmentHero title="Creating together." intro="Explore opportunities for intellectual exchange and purposeful creation." image={process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL} />
 <ul className={styles.directory}>{pathways.map(p=><li key={p.id}><h2><Link href={`/collaboration/${p.id}`}>{p.title}</Link></h2><p>{p.description}</p><p>{p.destination}</p></li>)}</ul>
 <p>Do not send confidential information or trade secrets. An inquiry does not establish a partnership or confidentiality agreement.</p>
 <Link href="/contact">Professional correspondence</Link></main>;
}

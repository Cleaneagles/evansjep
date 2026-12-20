import { EnvironmentHero } from "@/components/EnvironmentHero";
import Link from "next/link";
import { forumTopics, communityGuidelines } from "../../lib/forum";
import styles from "../intellectual.module.css";
export const metadata={title:"The Forum",robots:{index:false,follow:false}};
export default function Community(){
 return <main className={styles.page}>
 <EnvironmentHero title="Understanding through exchange." intro="The Forum — a community for people who think, learn, create and build." image={process.env.NEXT_PUBLIC_UNDERSTANDING_IMAGE_URL} />
 <section aria-labelledby="topics"><h2 id="topics">Discussion areas</h2><ul className={styles.directory}>{forumTopics.map(t=><li key={t.id}><h3><Link href={`/community/${t.id}`}>{t.title}</Link></h3><p>{t.description}</p></li>)}</ul></section>
 <section aria-labelledby="guidelines"><h2 id="guidelines">Community guidelines</h2><ul>{communityGuidelines.map(g=><li key={g}>{g}</li>)}</ul></section>
 <p>Community participation is not yet open. No accounts, posts or private messages are collected here.</p>
 <Link href="/collaboration">Explore professional collaboration</Link>
 </main>;
}

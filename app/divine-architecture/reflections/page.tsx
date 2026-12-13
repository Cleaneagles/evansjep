import type { Metadata } from "next";
import Link from "next/link";
import { collections } from "../../../lib/divine-architecture/catalog";
import styles from "../platform.module.css";

export const metadata: Metadata = {title:"Editorial Collections | Evans Jep",robots:{index:false,follow:false}};
export default function ReflectionsPage() {
  return <article className={styles.platform}>
    <header className={styles.hero}><p className={styles.eyebrow}>Intellectual and Scriptural Reflections</p><h1>Editorial Collections</h1><p>Fifteen reading and reflection themes grounded in Scripture.</p></header>
    <section className={styles.section} aria-labelledby="collections">
      <h2 id="collections">Explore the collections</h2>
      <ol className={styles.directory}>{collections.map((item,index)=><li key={item.id}><Link href={`/divine-architecture/reflections/${item.id}`}><span className={styles.eyebrow}>Collection {String(index+1).padStart(2,"0")}</span><h3>{item.title}</h3><p>{item.reference}</p></Link></li>)}</ol>
      <Link href="/divine-architecture">Return to The Divine Architecture</Link>
    </section>
  </article>;
}

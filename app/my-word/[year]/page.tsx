import Link from "next/link";
import {notFound} from "next/navigation";
import {annualWords} from "../../../lib/annual-word";
import {canIndex,identity} from "../../../lib/identity";
import {Reflection} from "./reflection";
import styles from "../word.module.css";
type Props={params:Promise<{year:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return annualWords.map(w=>({year:String(w.year)}));}
export async function generateMetadata({params}:Props){const {year}=await params;const entry=annualWords.find(w=>String(w.year)===year);if(!entry)return {};return {title:"My Word — "+year,description:entry.motto,alternates:{canonical:identity.url+"/my-word/"+year},robots:{index:canIndex,follow:canIndex},openGraph:{title:"My Word — "+year+" | Evans Jep",description:entry.motto,images:["/my-word-2027.svg"]}};}
export default async function Word({params}:Props){const {year}=await params;const w=annualWords.find(w=>String(w.year)===year);if(!w)notFound();return <main className={styles.page}>
<header className={styles.hero}><p>My Word — {w.year}</p><h1>{w.word.toUpperCase()}</h1><p>{w.motto}</p><blockquote>“{w.scripture}”<cite>{w.reference}</cite></blockquote></header>
<section className={styles.reading}><p>{w.introduction}</p><h2>Spiritual pillars</h2>{w.pillars.map(p=><details key={p.title} className={styles.pillar}><summary><strong>{p.title}</strong><span>{p.subtitle} · {p.reference}</span></summary><p>{p.reflection}</p></details>)}</section>
<section className={styles.reading}><h2>Personal prayer for {w.year}</h2>{w.prayer.map(p=><p key={p}>{p}</p>)}</section>
<section className={styles.reading}><h2>My life will reveal Christ</h2><p>{w.christReflection}</p><div>{w.declaration.map(line=><p key={line}>{line}</p>)}</div><details className={styles.pillar}><summary>Supporting Scriptures</summary><ul>{w.supportingScriptures.map(s=><li key={s.reference}><strong>{s.reference}</strong> — {s.theme}</li>)}</ul></details></section>
<section className={styles.reading}><h2>Declaration card</h2><a href="/my-word-2027.svg" download>Download declaration card (SVG)</a><Reflection year={w.year}/></section>
<footer className={styles.signature}><strong>EVANS JEP</strong><p>Faith. Knowledge. Purpose. Creation.</p><p>SOLI DEO GLORIA</p><p>To God alone be the glory.</p><Link href="/my-word">Annual archive</Link></footer></main>;}

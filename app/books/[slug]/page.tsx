import Link from "next/link";
import { notFound } from "next/navigation";
import { availablePublications } from "../../../lib/intellectual-platform";
import { listedEditions, formatPrice } from "../../../lib/book-editions";
import styles from "../../intellectual.module.css";
type Props={params:Promise<{slug:string}>};
export const dynamic="force-dynamic";
export async function generateMetadata({params}:Props){
 const {slug}=await params;
 const book=availablePublications().find(p=>p.slug===slug);
 return {title:book?.title??"Publication not found",robots:{index:false,follow:false}};
}
export default async function BookPage({params}:Props){
 const {slug}=await params;
 const book=availablePublications().find(p=>p.slug===slug);
 if(!book)notFound();
 const editions=listedEditions(slug);
 return <main className={styles.page}><h1>{book.title}</h1><p>{book.description}</p>
 <section aria-labelledby="editions"><h2 id="editions">Editions</h2>
 {editions.length?<ul className={styles.directory}>{editions.map(e=><li key={e.id}><h3>{e.format.toUpperCase()}</h3><p>{formatPrice(e)}</p></li>)}</ul>:<p>No editions are currently listed.</p>}
 <p>Online purchasing is not yet available.</p></section><Link href="/books">All publications</Link></main>;
}

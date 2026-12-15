import Link from "next/link";
import { availablePublications } from "../../lib/intellectual-platform";
import styles from "../intellectual.module.css";
export const metadata = {title:"Books & Publications | Evans Jep",robots:{index:false,follow:false}};
export default function BooksPage(){
 const books=availablePublications();
 return <main className={styles.page}><h1>Books &amp; Publications</h1>
 <p>Original ideas developed into enduring works.</p>
 {books.length ? <ul className={styles.directory}>{books.map(book=><li key={book.slug}><h2><Link href={`/books/${book.slug}`}>{book.title}</Link></h2><p>{book.description}</p><p>{book.formats.join(", ")}</p></li>)}</ul> : <p>No publications are currently listed. Online purchasing is not yet available.</p>}
 </main>;
}

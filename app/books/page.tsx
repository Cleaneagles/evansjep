import { availablePublications } from "../../lib/intellectual-platform";
import styles from "../intellectual.module.css";
export const metadata = {title:"Books & Publications | Evans Jep",robots:{index:false,follow:false}};
export default function BooksPage(){
 const books=availablePublications();
 return <main className={styles.page}><h1>Books &amp; Publications</h1>
 <p>Original ideas developed into enduring works.</p>
 {books.length ? <ul className={styles.directory}>{books.map(book=><li key={book.slug}><h2>{book.title}</h2><p>{book.description}</p><p>{book.formats.join(", ")}</p></li>)}</ul> : <p>No publications are currently available for purchase.</p>}
 </main>;
}

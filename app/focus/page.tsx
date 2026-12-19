import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
export const metadata = pageMetadata("Focus", "Areas of inquiry and development across engineering, knowledge and purposeful creation.", "/focus");
export default function Focus() {
  return (
    <main className="editorial">
      <h1>Focus</h1>
      <p>Areas of inquiry and development.</p>
      <ul className="editorial-list">
        <li>
          <Link href="/my-word/2027">My Word — 2027</Link>
        </li>
        <li>
          <Link href="/engineering">Engineering and technology</Link>
        </li>
        <li>
          <Link href="/divine-architecture">The Divine Architecture</Link>
        </li>
        <li>
          <Link href="/thinking">Intellectual exploration</Link>
        </li>
        <li>
          <Link href="/collaboration">Ideas and collaboration</Link>
        </li>
      </ul>
    </main>
  );
}

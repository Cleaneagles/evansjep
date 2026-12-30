import Link from "next/link";

/** The public identity is the name itself. The historical symbol remains an asset. */
export function BrandLockup() {
  return (
    <Link href="/" className="wordmark brand-lockup-link" aria-label="Evans Jep home">
      <span className="ej-wordmark">Evans Jep</span>
    </Link>
  );
}

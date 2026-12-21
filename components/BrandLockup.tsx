import Image from "next/image";
import Link from "next/link";

export function BrandLockup() {
  return (
    <Link href="/" className="wordmark brand-lockup-link" aria-label="Evans Jep home">
      <Image
        src="/brand/evans-jep-lockup.svg"
        alt=""
        width={121}
        height={32}
        unoptimized
        className="brand-lockup-image"
      />
    </Link>
  );
}

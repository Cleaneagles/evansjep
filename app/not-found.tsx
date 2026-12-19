import Link from "next/link";
import { Editorial } from "@/components/Editorial";

export default function NotFound() {
  return (
    <Editorial title="Page not found" intro="The page you requested is unavailable.">
      <Link className="text-link" href="/">
        Return home
      </Link>
    </Editorial>
  );
}

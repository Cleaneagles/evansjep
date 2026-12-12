"use client";

import Link from "next/link";
import { Editorial } from "@/components/Editorial";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Editorial title="Page unavailable" intro="Something interrupted this page.">
      <button type="button" className="primary-link" onClick={reset}>
        Try again
      </button>
      <p>
        <Link className="text-link" href="/">
          Return home
        </Link>
      </p>
    </Editorial>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

export function Navbar({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  function navigation() {
    return links.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
        onClick={() => {
          if (menu.current) menu.current.open = false;
        }}
      >
        {label}
      </Link>
    ));
  }

  return (
    <header className="masthead">
      <Link href="/" className="wordmark">
        Evans Jep
      </Link>
      <nav className="desktop-nav" aria-label="Primary">
        {navigation()}
      </nav>
      <details
        className="mobile-nav"
        ref={menu}
        onKeyDown={(event) => {
          if (event.key === "Escape" && menu.current?.open) {
            menu.current.open = false;
            trigger.current?.focus();
          }
        }}
      >
        <summary ref={trigger}>Menu</summary>
        <nav aria-label="Primary">{navigation()}</nav>
      </details>
    </header>
  );
}

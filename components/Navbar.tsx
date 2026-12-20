"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { BrandLockup } from "./BrandLockup";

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

  const secondary = [
    { href: "/engineering", label: "Engineering Library" },
    { href: "/books", label: "Books & Publications" },
    { href: "/divine-architecture", label: "The Divine Architecture" },
    { href: "/my-word/2027", label: "My Word — 2027" },
    { href: "/community", label: "The Forum" },
    { href: "/my-library", label: "My Library" },
    { href: "/collaboration", label: "Ideas & Collaboration" },
  ];

  return (
    <header className="masthead">
      <BrandLockup />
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
        <summary ref={trigger} aria-label="Toggle navigation">
          <svg
            className="menu-open-icon"
            aria-hidden="true"
            width="26"
            height="24"
            viewBox="0 0 26 24"
            fill="none"
          >
            <path d="M2 7h22M2 17h22" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <svg
            className="menu-close-icon"
            aria-hidden="true"
            width="26"
            height="24"
            viewBox="0 0 26 24"
            fill="none"
          >
            <path d="m5 4 16 16M21 4 5 20" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </summary>
        <nav aria-label="Mobile navigation" className="cinematic-menu">
          <div className="cinematic-menu-primary">{navigation()}</div>
          <div className="cinematic-menu-secondary">
            {secondary.map(({ href, label }) => (
              <Link key={href} href={href} onClick={() => { if (menu.current) menu.current.open = false; }} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
            ))}
          </div>
          <p className="cinematic-menu-signature">Faith. Knowledge. Purpose. Creation.</p>
        </nav>
      </details>
    </header>
  );
}

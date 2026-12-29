"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BrandLockup } from "./BrandLockup";
import { AppearanceControl } from "./AppearanceControl";
import { MotionPreferenceControl } from "./MotionPreference";

export function Navbar({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        window.location.assign("/discover");
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  function current(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined;
  }

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  function navigation() {
    return links.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        aria-current={current(href)}
        onClick={closeMenu}
      >
        {label}
      </Link>
    ));
  }


  return (
    <header className="masthead">
      <BrandLockup />
      <nav className="desktop-nav" aria-label="Primary">
        {navigation()}
        <Link href="/my-library" aria-current={current("/my-library")} onClick={closeMenu}>Library</Link>
      </nav>
      <Link href="/services" className="masthead-cta" aria-current={current("/services")} onClick={closeMenu}>
        <span>Work with me</span> <span aria-hidden="true">↗</span>
      </Link>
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
            <Link href="/about#faith" onClick={closeMenu}>Faith &amp; Convictions</Link>
            <Link href="/community" aria-current={current("/community")} onClick={closeMenu}>The Forum</Link>
          </div>
          <div className="compact-menu-tools">
            <Link href="/discover" aria-current={current("/discover")} aria-label="Search knowledge" onClick={closeMenu}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>Search</span></Link>
            <Link href="/my-library" aria-current={current("/my-library")} aria-label="My Library" onClick={closeMenu}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 4h5v16H4zM11 4h5v16h-5zM18 5l3 14"/></svg><span>Library</span></Link>
            <Link href="/account" aria-current={current("/account")} aria-label="Account" onClick={closeMenu}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>Account</span></Link>
          </div>
          <div className="menu-resource-links">
            <Link href="/start" onClick={closeMenu}>Starting points</Link>
            <Link href="/engineering" onClick={closeMenu}>Learning resources</Link>
            <Link href="/studio" onClick={closeMenu}>Practice Studio</Link>
            <Link href="/books" onClick={closeMenu}>Publications</Link>
            <Link href="/services" aria-current={current("/services")} onClick={closeMenu}>Professional services</Link>
          </div>
          <div id="display-preferences" className="display-preferences menu-display-preferences">
            <AppearanceControl />
            <MotionPreferenceControl />
          </div>
          <div className="menu-information">
            <Link href="/privacy" onClick={closeMenu}>Privacy</Link>
            <Link href="/accessibility" onClick={closeMenu}>Accessibility</Link>
            <a href="/feed.xml">RSS</a>
          </div>
        </nav>
      </details>
    </header>
  );
}

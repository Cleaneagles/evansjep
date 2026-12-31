"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef } from "react";
import { BrandLockup } from "./BrandLockup";
import { AppearanceControl } from "./AppearanceControl";
import { MotionPreferenceControl } from "./MotionPreference";

type Destination = { href: string; label: string };
type Section = { destinations: readonly Destination[]; resources: readonly Destination[] };

const sections: Record<string, Section> = {
  "/about": {
    destinations: [
      { href: "/about", label: "Biography" },
      { href: "/about#faith", label: "Faith & Convictions" },
      { href: "/about#media", label: "Media & press" },
    ],
    resources: [{ href: "/principles", label: "Principles" }],
  },
  "/thinking": {
    destinations: [
      { href: "/thinking", label: "Insights & articles" },
      { href: "/research", label: "Research inquiries" },
      { href: "/atlas", label: "Intelligence Atlas" },
      { href: "/books", label: "Publications" },
    ],
    resources: [
      { href: "/archive", label: "Publication archive" },
      { href: "/discover", label: "Knowledge catalogue" },
    ],
  },
  "/focus": {
    destinations: [
      { href: "/focus", label: "Current focus" },
      { href: "/services", label: "Professional services" },
      { href: "/collaboration", label: "Ideas & collaboration" },
    ],
    resources: [
      { href: "/studio/website", label: "Prepare a website brief" },
      { href: "/services/commerce", label: "Digital commerce" },
      { href: "/contact", label: "Contact" },
    ],
  },
  "/engineering": {
    destinations: [
      { href: "/start", label: "Starting points" },
      { href: "/engineering", label: "Engineering Library" },
      { href: "/studio", label: "Practice Studio" },
      { href: "/products", label: "Digital products & launch kits" },
      { href: "/journeys", label: "Learning journeys" },
    ],
    resources: [
      { href: "/books", label: "Publications" },
      { href: "/discover", label: "Knowledge catalogue" },
      { href: "/community", label: "The Forum" },
    ],
  },
};

function Direction({ back = false, destination = false }: { back?: boolean; destination?: boolean }) {
  return (
    <svg className="ej-nav-direction" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d={back ? "M16 10H4m5-5-5 5 5 5" : destination ? "M4 10h12m-5-5 5 5-5 5" : "m8 4 6 6-6 6"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Navbar({ links }: { links: Destination[] }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);

  function resetSections() {
    panel.current?.querySelectorAll<HTMLDetailsElement>(".ej-nav-group[open]").forEach((section) => { section.open = false; });
    if (panel.current) panel.current.scrollTop = 0;
  }

  function closeMenu() {
    if (menu.current) menu.current.open = false;
    resetSections();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        window.location.assign("/discover");
      }
    }
    function dismissOutside(event: PointerEvent) {
      if (menu.current?.open && event.target instanceof Node && !menu.current.closest(".masthead")?.contains(event.target)) {
        menu.current.open = false;
      }
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("pointerdown", dismissOutside);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("pointerdown", dismissOutside);
    };
  }, []);

  function current(href: string) {
    if (href.includes("#")) return undefined;
    return pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined;
  }

  function destination({ href, label }: Destination, primary = false) {
    return (
      <Link className={primary ? "ej-nav-primary-link" : "ej-nav-resource-link"} key={href} href={href} aria-current={current(href)} onClick={closeMenu}>
        <span>{label}</span>{primary && <Direction destination />}
      </Link>
    );
  }

  function sectionSummary(label: string) {
    return (
      <summary className="ej-nav-section-trigger">
        <span className="ej-nav-section-label">{label}<Direction /></span>
        <span className="ej-nav-back-label"><Direction back /> All navigation</span>
      </summary>
    );
  }

  function onSectionToggle() {
    if (panel.current) panel.current.scrollTop = 0;
  }

  function sectionView(label: string, section: Section) {
    return (
      <details className="ej-nav-group" name="ej-navigation-sections" onToggle={onSectionToggle}>
        {sectionSummary(label)}
        <div className="ej-nav-subview">
          <p className="ej-nav-section-caption">{label}</p>
          <div className="ej-nav-destinations">{section.destinations.map((item) => destination(item, true))}</div>
          {section.resources.length > 0 && (
            <div className="ej-nav-resources">
              <p className="ej-nav-section-caption">Related resources</p>
              {section.resources.map((item) => destination(item))}
            </div>
          )}
        </div>
      </details>
    );
  }

  return (
    <header className="masthead">
      <BrandLockup />
      <nav className="desktop-nav" aria-label="Primary">
        {links.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)} onClick={closeMenu}>{label}</Link>)}
        <Link href="/my-library" aria-current={current("/my-library")} onClick={closeMenu}>Library</Link>
      </nav>
      <Link href="/services" className="masthead-cta" aria-label="Work with me" aria-current={current("/services")} onClick={closeMenu}>
        <span className="ej-work-full">Work with me</span><span className="ej-work-short" aria-hidden="true">Work</span> <span aria-hidden="true">↗</span>
      </Link>
      <Link href="/discover" className="masthead-search" aria-label="Search the site" aria-current={current("/discover")} onClick={closeMenu}><span className="ej-search-symbol" aria-hidden="true" /></Link>
      <details
        className="mobile-nav"
        ref={menu}
        onToggle={(event) => {
          if (event.target === event.currentTarget && !event.currentTarget.open) resetSections();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && menu.current?.open) {
            event.preventDefault();
            closeMenu();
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
        <nav ref={panel} aria-label="Mobile navigation" className="cinematic-menu ej-progressive-menu">
          <div className="cinematic-menu-primary ej-nav-view">
            {links.map((item) => (
              <Fragment key={item.href}>
                {sections[item.href] ? sectionView(item.label, sections[item.href]) : destination(item, true)}
                {item.href === "/thinking" && sectionView("Explore", sections["/engineering"])}
              </Fragment>
            ))}
            <details className="ej-nav-group ej-nav-preferences" name="ej-navigation-sections" onToggle={onSectionToggle}>
              {sectionSummary("Display preferences")}
              <div className="ej-nav-subview">
                <p className="ej-nav-section-caption">Display preferences</p>
                <div id="display-preferences" className="display-preferences menu-display-preferences">
                  <AppearanceControl />
                  <MotionPreferenceControl />
                </div>
                <div className="menu-information">
                  <Link href="/privacy" onClick={closeMenu}>Privacy</Link>
                  <Link href="/accessibility" onClick={closeMenu}>Accessibility</Link>
                  <a href="/feed.xml" onClick={closeMenu}>RSS</a>
                </div>
              </div>
            </details>
          </div>
          <div className="compact-menu-tools">
            <Link href="/discover" aria-current={current("/discover")} aria-label="Search knowledge" onClick={closeMenu}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span>Search</span></Link>
            <Link href="/my-library" aria-current={current("/my-library")} aria-label="My Library" onClick={closeMenu}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 4h5v16H4zM11 4h5v16h-5zM18 5l3 14"/></svg><span>Library</span></Link>
            <Link href="/account" aria-current={current("/account")} aria-label="Account" onClick={closeMenu}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>Account</span></Link>
          </div>
        </nav>
      </details>
    </header>
  );
}

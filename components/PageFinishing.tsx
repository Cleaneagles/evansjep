"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { type EndingFamily, publicShareUrl, resolveEnding } from "@/lib/page-endings";
import { BrandLockup } from "./BrandLockup";
import { PublicProfileLinks } from "./PublicProfileLinks";

function ShareResource({ url }: { url: string }) {
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setManual(false);
      setStatus("Link copied. Send it to someone who could use it.");
    } catch {
      setManual(true);
      setStatus("Copy the public link below.");
    }
  }

  async function share() {
    const data = { title: "Evans Jep", url };
    try {
      if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(data))) {
        await navigator.share(data);
        setStatus("Share handed to your device.");
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    await copyLink();
  }

  return (
    <div className="resource-share">
      <div className="resource-share-buttons">
        <button type="button" onClick={share}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="m8 10.5 8-4M8 13.5l8 4"/></svg>
          Share this page
        </button>
        <button type="button" onClick={copyLink}>Copy link</button>
      </div>
      {status && <p role="status" className="share-feedback">{status}</p>}
      {manual && <label className="manual-share-link">Public link<input readOnly value={url} onFocus={(event) => event.target.select()} /></label>}
    </div>
  );
}

type Props = { origin: string; registered: Readonly<Record<string, EndingFamily>>; year: number };

function HomeDirectory({ origin, year }: Pick<Props, "origin" | "year">) {
  const url = publicShareUrl(origin, "/");
  return (
    <footer className="home-directory">
      <div className="home-directory-invitation">
        <div>
          <h2>Pass something useful on.</h2>
          <p>Know someone who is learning, building or looking for direction? Give them a place to begin.</p>
        </div>
        {url && <ShareResource url={url} />}
      </div>
      <div className="home-directory-grid">
        <div className="home-directory-brand">
          <BrandLockup />
          <p className="home-directory-tagline">Rooted in Christ. Committed to excellence.</p>
          <Link className="home-directory-link" href="/about#faith">Faith &amp; Convictions <span aria-hidden="true">↗</span></Link>
        </div>
        <nav aria-label="Learn and apply">
          <h3>Learn &amp; apply</h3>
          <Link className="home-directory-link" href="/start">Starting points</Link>
          <Link className="home-directory-link" href="/engineering">Engineering Library</Link>
          <Link className="home-directory-link" href="/studio">Practice Studio</Link>
          <Link className="home-directory-link" href="/books">Books &amp; Publications</Link>
        </nav>
        <nav aria-label="Founder and engagement">
          <h3>Understand &amp; connect</h3>
          <Link className="home-directory-link" href="/about">Founder &amp; Biography</Link>
          <Link className="home-directory-link" href="/pectran">PECTRAN</Link>
          <Link className="home-directory-link" href="/services">Professional services</Link>
          <Link className="home-directory-link" href="/contact">Contact</Link>
        </nav>
        <nav aria-label="Knowledge and community">
          <h3>Continue exploring</h3>
          <Link className="home-directory-link" href="/discover">Search knowledge</Link>
          <Link className="home-directory-link" href="/research">Research</Link>
          <Link className="home-directory-link" href="/community">Forum</Link>
          <Link className="home-directory-link" href="/my-library">My Library</Link>
        </nav>
      </div>
      <div className="home-directory-connect">
        <h3>Connect with Evans Jep</h3>
        <PublicProfileLinks />
      </div>
      <div className="home-directory-legal">
        <small>© {year} Evans Jep</small>
        <nav aria-label="Website information">
          <Link className="home-directory-link" href="/privacy">Privacy</Link>
          <Link className="home-directory-link" href="/accessibility">Accessibility</Link>
          <a className="home-directory-link" href="/feed.xml">RSS</a>
        </nav>
      </div>
    </footer>
  );
}

export function PageFinishing({ origin, registered, year }: Props) {
  const path = usePathname();
  if (path === "/") return <HomeDirectory origin={origin} year={year} />;
  const ending = resolveEnding(path, registered);
  if (!ending) return null;
  const url = publicShareUrl(origin, path, registered);
  return (
    <section className="page-finale" aria-labelledby="page-finale-title">
      <div className="page-finale-inner">
        <div className="page-finale-reflection">
          <h2 id="page-finale-title">{ending.title}</h2>
          <p>{ending.prompt}</p>
          {url && <ShareResource key={url} url={url} />}
        </div>
        <nav aria-label="Continue from this page" className="page-finale-next">
          {ending.actions.map(({ href, label, description }) => (
            <Link className="page-finale-next-link" key={href} href={href}>
              <div><strong>{label}</strong><p>{description}</p></div>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

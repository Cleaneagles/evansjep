import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "./globals.css";
import "./editorial.css";
import "./home.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { BrandLockup } from "@/components/BrandLockup";
import { Navbar } from "@/components/Navbar";
import { canIndex, identity } from "@/lib/identity";

export const metadata: Metadata = {
  metadataBase: new URL(identity.url),
  title: { default: identity.name, template: "%s · Evans Jep" },
  description: identity.description,
  robots: { index: canIndex, follow: canIndex },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

const links = [
  { href: "/about", label: "About" },
  { href: "/pectran", label: "Pectran" },
  { href: "/thinking", label: "Insights" },
  { href: "/focus", label: "Focus" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div className="page-shell">
          <Container>
            <Navbar links={links} />
            <div id="main-content" tabIndex={-1}>
              {children}
            </div>
            <footer className="editorial-footer expanded-footer cinematic-footer">
              <div>
                <BrandLockup />
                <p>
                  {identity.positioning} {identity.mission}
                </p>
                <p>{identity.signature}</p>
                <p>
                  {identity.foundation} {identity.doxology}
                </p>
              </div>
              <nav aria-label="Discover">
                <strong>Discover</strong>
                <Link href="/about">Biography</Link>
                <Link href="/media">Biography &amp; Media</Link>
                <Link href="/thinking">Insights</Link>
                <Link href="/focus">Focus</Link>
                <Link href="/principles">Principles</Link>
                
              </nav>
              <nav aria-label="Knowledge">
                <strong>Knowledge</strong>
                <Link href="/engineering">Engineering Library</Link>
                <Link href="/books">Books &amp; Publications</Link>
                
                <Link href="/divine-architecture">The Divine Architecture</Link>
              </nav>
              <nav aria-label="Engage">
                <strong>Engage</strong>
                
                <Link href="/collaboration">Ideas &amp; Collaboration</Link>
                <Link href="/community">The Forum</Link>
                <Link href="/contact">Contact</Link>

              </nav>
              <nav aria-label="Personal">
                <strong>Personal</strong>
                <Link href="/my-library">My Library</Link>
                <Link href="/my-word/2027">My Word — 2027</Link>
                <Link href="/account">Account</Link>
              </nav>
              <div className="footer-institution">
                <Link href="/pectran">PECTRAN <span aria-hidden="true">↗</span></Link>
                <p>Architecting what comes next.</p>
              </div>
              <div className="footer-bottom">
                <small>© {new Date().getFullYear()} Evans Jep</small>
                <nav aria-label="Website information">
                  <Link href="/privacy">Privacy</Link>
                  <Link href="/accessibility">Accessibility</Link>
                  <a href="/feed.xml">RSS</a>
                </nav>
              </div>
            </footer>
          </Container>
        </div>
      </body>
    </html>
  );
}

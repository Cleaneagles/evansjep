import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "./globals.css";
import "./editorial.css";
import "./home.css";
import "./experience.css";
import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";

const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-instrument" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
import Link from "next/link";
import { Container } from "@/components/Container";
import { BrandLockup } from "@/components/BrandLockup";
import { AppearanceControl } from "@/components/AppearanceControl";
import { Navbar } from "@/components/Navbar";
import { SiteMotion } from "@/components/SiteMotion";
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
  { href: "/pectran", label: "PECTRAN" },
  { href: "/thinking", label: "Insights" },
  { href: "/focus", label: "Focus" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${manrope.variable}`}>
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
            <SiteMotion />
            <footer className="editorial-footer expanded-footer cinematic-footer">
              <div>
                <BrandLockup />
              </div>
              <nav aria-label="Discover">
                <strong>Discover</strong>
                <Link href="/about">Biography</Link>
                <Link href="/founder">Founder&apos;s Office</Link>
                <Link href="/enterprise">Enterprise ecosystem</Link>
                <Link href="/impact">Impact &amp; Legacy</Link>
                <Link href="/pectran">PECTRAN</Link>
                <Link href="/media">Biography &amp; Media</Link>
                <Link href="/thinking">Insights</Link>
                <Link href="/focus">Focus</Link>
                <Link href="/principles">Principles</Link>
                
              </nav>
              <nav aria-label="Knowledge">
                <strong>Knowledge</strong>
                <Link href="/discover">Search knowledge</Link>
                <Link href="/atlas">Intelligence Atlas</Link>
                <Link href="/archive">Knowledge Archive</Link>
                <Link href="/journeys">Learning Journeys</Link>
                <Link href="/engineering">Engineering Library</Link>
                <Link href="/research">Research</Link>
                <Link href="/books">Books &amp; Publications</Link>
                
                
              </nav>
              <nav aria-label="Engage">
                <strong>Engage</strong>
                
                <Link href="/collaboration">Ideas &amp; Collaboration</Link>
                <Link href="/community">The Forum</Link>
                <Link href="/contact">Contact</Link>

              </nav>
              <nav aria-label="Personal and spiritual development">
                <strong>Personal &amp; spiritual</strong>
                <Link href="/faith">Faith &amp; Convictions</Link>
                <Link href="/divine-architecture">The Divine Architecture</Link>
                <Link href="/my-library">My Library</Link>
                <Link href="/my-word/2027">My Word — 2027</Link>
                <Link href="/account">Account</Link>
              </nav>
              <div className="footer-bottom">
                <AppearanceControl />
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

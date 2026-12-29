import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "./globals.css";
import "./editorial.css";
import "./home.css";
import "./experience.css";
import "./mobile-cinematic.css";
import "./knowledge.css";
import "./signature-materials.css";
import "./founder-editorial.css";
import "./portrait-colour.css";
import "./home-discovery.css";
import "./editorial-gateway.css";
import "./cinematic-chapters.css";
import "./cinematic-founder.css";
import "./biography-chapters.css";
import "./home-editorial-focus.css";
import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";

const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-instrument" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
import Link from "next/link";
import { Container } from "@/components/Container";
import { BrandLockup } from "@/components/BrandLockup";
import { MotionPreferenceControl } from "@/components/MotionPreference";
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
  { href: "/about", label: "Founder" },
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
              <nav aria-label="Explore">
                <strong>Explore</strong>
                <Link href="/start">Start here</Link>
                <Link href="/studio">Practice Studio</Link>
                <Link href="/about">Founder &amp; Biography</Link>
                <Link href="/pectran">PECTRAN</Link>
                <Link href="/thinking">Insights</Link>
                <Link href="/books">Books &amp; Publications</Link>
                <Link href="/engineering">Engineering Library</Link>
              </nav>
              <nav aria-label="Founder and engagement">
                <strong>Founder &amp; Connect</strong>
                <Link href="/about#faith">Faith &amp; Convictions</Link>
                <Link href="/about#office">Founder&apos;s Office</Link>
                <Link href="/about#media">Media &amp; Press</Link>
                <Link href="/impact">Impact &amp; Legacy</Link>
                <Link href="/services">Professional services</Link>
                <Link href="/collaboration">Collaboration</Link>
                <Link href="/contact">Contact</Link>
              </nav>
              <nav aria-label="Knowledge and community">
                <strong>Knowledge &amp; Community</strong>
                <Link href="/discover">Search</Link>
                <Link href="/research">Research</Link>
                <Link href="/divine-architecture">The Divine Architecture</Link>
                <Link href="/community">Forum</Link>
                <Link href="/my-library">My Library</Link>
              </nav>
              <div className="footer-bottom">
                <div id="display-preferences" className="display-preferences"><AppearanceControl /><MotionPreferenceControl /></div>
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

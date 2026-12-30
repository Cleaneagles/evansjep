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
import "./public-navigation.css";
import "./public-opening.css";
import "./public-experience.css";
import "./kinetic-motion.css";
import "./commercial-discovery.css";
import "./chapter-evidence.css";
import "./applied-experience.css";
import "./editorial-discovery.css";
import "./opening-evidence.css";
import "./signature-opening.css";
import "./progressive-navigation.css";
import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";

const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-instrument" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
import { Container } from "@/components/Container";
import { Navbar } from "@/components/Navbar";
import { SiteMotion } from "@/components/SiteMotion";
import { PageFinishing } from "@/components/PageFinishing";
import { publicKnowledge } from "@/lib/knowledge-index";
import { type EndingFamily, registeredDetailFamily } from "@/lib/page-endings";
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
  const registered: Record<string, EndingFamily> = {};
  for (const resource of publicKnowledge()) {
    const family = registeredDetailFamily(resource.href);
    if (family) registered[resource.href] = family;
  }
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
            <PageFinishing origin={identity.url} registered={registered} year={new Date().getFullYear()} />
          </Container>
        </div>
      </body>
    </html>
  );
}

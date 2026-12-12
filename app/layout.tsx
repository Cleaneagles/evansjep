import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/source-serif-4/wght.css";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import "./globals.css";
import "./editorial.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Navbar } from "@/components/Navbar";
import { canIndex, identity } from "@/lib/identity";
import { collectionNames, publications } from "@/lib/publications";

export const metadata: Metadata = {
  metadataBase: new URL(identity.url),
  title: { default: identity.name, template: "%s · Evans Jep" },
  description: identity.description,
  robots: { index: canIndex, follow: canIndex },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

const additionalCollections = [...new Set(publications.map(({ collection }) => collection))]
  .filter((collection) => collection !== "thinking")
  .map((collection) => ({ href: `/${collection}`, label: collectionNames[collection] }));

const links = [
  { href: "/about", label: "About" },
  { href: "/thinking", label: "Thinking" },
  ...additionalCollections,
  { href: "/principles", label: "Principles" },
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
            <footer className="editorial-footer">
              <Link href="/" className="wordmark">
                Evans Jep
              </Link>
              <nav aria-label="Footer">
                <Link href="/privacy">Privacy</Link>
                <Link href="/accessibility">Accessibility</Link>
                <a href="/feed.xml">RSS feed</a>
              </nav>
            </footer>
          </Container>
        </div>
      </body>
    </html>
  );
}

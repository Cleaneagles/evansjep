# Elemental Architecture V3.0 — homepage A/C hybrid

**Review package:** EJ-V3.0-02 · 17 December 2026

The founder rejected the initial portal-like wireframe, compared the existing
Vercel site with three original concept prototypes, and selected an A/C hybrid
while preserving the existing photographic identity. This implementation retains
the actual live-site portrait, mark and mission, with editorial learning and
spiritual discovery further down the page. It is a candidate for review, not
production release authorization.

## Implementation decisions

- The authentic public Vercel hero is retained byte-for-byte in
  `public/photos/evans-jep-hero-enhanced.webp` (1150 × 1367,
  SHA-256 `24f4d26f1b3b4def84f62d1269e090d07c53d3d08fc26e473ba2399e65c625f1`).
- The original visible SVG brand lockup is retained byte-for-byte as
  `public/brand/evans-jep-lockup.svg`
  (SHA-256 `6bcf352841bf7ce9936c9f8491eba9cb452d45c1db076f9ba8d84fedb2a3ec32`).
  It contains no scripts, event handlers or externally loaded assets. A shared
  accessible brand link is used in the existing header and footer.
- The dark homepage is scoped via CSS to the homepage marker; the rest of the
  platform retains its porcelain editorial environment and existing routes.
  The five primary navigation categories and symbol-only mobile menu are intact.
- Hero: original mission, personal biography and PECTRAN destination.
  Discipline principle follows the hero, then a porcelain Engineering Library
  and Insights section with exact titles from the existing lesson register.
  The Divine Architecture, the first three lines of the annual declaration, a
  separate institutional introduction, focus and collaboration follow.
- No publication, founder credential, research claim, institutional affiliation
  or member activity was fabricated. The existing footer discoverability is
  retained, including the fail-closed account-status destination. There are no
  new payment, checkout, Appwrite, member or contact capabilities.
- No new dependencies. No Appwrite, Supabase, Vercel settings or unrelated
  repositories changed. Existing preview noindex, CSP, private cache and member
  availability controls are unchanged.

## Actual assurance

The implementation was tested against the verified inherited PR tree
`29b283a3b69cc0e0c513766b156bf2c7a2401917`,
remote parent `f3b980cfb5870054e6e7abe6c576da1f972a92e8`.

| Check | Result |
| --- | --- |
| Lint | Passed (inherited informational diagnostics) |
| Type checking | Passed |
| Unit tests | 32 passed |
| Production build | Passed |
| Ordinary browser suite | 13 passed; six fixture-only checks skipped here |
| Isolated publishing suite | Six passed separately |
| Local member review | 10/10 passed |
| Dependency audit | Zero reported vulnerabilities |
| Responsive homepage capture | Nine widths (320, 375, 390, 430, 768, 1024, 1363, 1440, 1920), no horizontal overflow or browser page errors |
| Automated accessibility | Representative homepage, editorial and learning route scans passed; not a full WCAG conformance audit |

The new regression checks real image and logo responses, actual route destinations,
the full annual declaration and navigation out of the dark layout. Existing
security assertions and private-route tests are retained.

## Remaining gates

The canonical live Vercel deployment remains separate from this branch; branch
automatic Vercel deployment is disabled. A release requires separate founder
authorization; no main changes or PR merge. Appwrite live acceptance is still
blocked by the previously identified access/provisioning issue and was not
activated or retested in this front-end package. No new field performance
measurements or complete assistive-technology evaluation were made.

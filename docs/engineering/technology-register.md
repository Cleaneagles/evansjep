# Technology adoption register

Package versions and transitive licenses are resolved in the npm lockfile. Vulnerability review runs through `npm audit`. Reevaluate overrides when Next.js updates its dependencies.

| Technology | Adoption and responsibility | License | Maintenance and replacement |
| --- | --- | --- | --- |
| [Next.js](https://nextjs.org/docs/15) 15.5.29, [React](https://react.dev/) 19, [TypeScript](https://www.typescriptlang.org/) 5 | Retained and integrated. App Router, static generation, metadata, strict types and isolated client components. Same-major Next.js security update from 15.5.19. | MIT, MIT, Apache-2.0 | Maintain the lockfile. Review upstream support before a major migration. |
| [Node.js](https://nodejs.org/) 24 and npm | Retained. Matches the Vercel runtime. Native test runner avoids a separate unit-test stack. | MIT, Artistic-2.0 | Test on latest Node 24 patch. |
| [Supabase JS](https://github.com/supabase/supabase-js) 2.108.x | Retained, integrated behind an explicit enable switch. No hosted write verified. | MIT | Reuse existing project. Replace the contact adapter if the approved destination changes. |
| [Zod](https://zod.dev/) 4.6.x | Adopted. Validates records, dates, discriminated kinds, safe references and approved membership. | MIT | Keep the JSON format independent of the validator. |
| [react-markdown](https://github.com/remarkjs/react-markdown) 10 and [remark-gfm](https://github.com/remarkjs/remark-gfm) 4 | Adopted. Render Markdown at the server with raw HTML disabled and no remote image loading. | MIT | Preserve content as standard Markdown and review parser upgrades as security changes. |
| [Fontsource Inter](https://fontsource.org/fonts/inter) and [Source Serif 4](https://fontsource.org/fonts/source-serif-4) 5.3.x | Adopted. Serve variable webfonts from the site. CSS system fonts provide fallbacks. | OFL-1.1 | Review font weights, rendering and license before replacing. |
| [Biome](https://biomejs.dev/) 2 | Adopted. Source formatting and lint, including accessibility heuristics. | MIT OR Apache-2.0 | Run the lockfile version in CI. ESLint 9 was evaluated and removed because the latest 9.x registry package reports end of support. |
| [Playwright](https://playwright.dev/) and [axe](https://github.com/dequelabs/axe-core-npm) | Adopted. Browser navigation, representative layouts, metadata and automated accessibility in Chromium. | Apache-2.0, MPL-2.0 | Update browser binaries with Playwright and preserve semantic assertions. |
| [GitHub Actions](https://docs.github.com/en/actions) and [Dependabot](https://docs.github.com/en/code-security/dependabot) | Configured. Immutable pins, pull-request checks and scheduled dependency PR proposals. | Hosted service | Verify Actions settings and update pins with Dependabot. |
| [Vercel](https://vercel.com/docs/git) | Retained. Existing deployment infrastructure. The foundation branch opts out of automatic Git deployment. | Hosted service | Keep hosting settings and credentials out of the repo. The app can run as a standard Node service. |

The initial npm audit named Next.js, PostCSS, sharp, nanoid and source-map-js. Narrow overrides select fixed versions of the four transitive dependencies while preserving existing framework contracts. Verify native sharp in a reproducible installation and revisit the overrides when dependency ranges permit removal.

Plain CSS and native disclosure cover existing interface needs. Radix, React Aria, shadcn/ui, Tailwind, Motion and Storybook remain deferred. Markdown and the public JSON registry cover current editorial requirements. MDX, Pagefind, Fuse, FlexSearch, a CMS, KaTeX, syntax-highlighting packages and interactive diagrams remain deferred pending approved content and measured need. CodeQL, hosted analytics, user authentication and additional infrastructure are outside this review.

## Proposed commercial-intake dependency (EJ-006G.4)

A dependency-free, server-side [Upstash Redis REST](https://upstash.com/docs/redis/features/restapi) adapter is staged as a candidate shared counter. It uses standard Redis EVAL and HTTPS; no npm package, account, hosted database, credentials or subscription has been added. Replace the adapter with an approved equivalent providing atomic multi-key reservations; a local memory counter is not equivalent across serverless instances. Provider approval, cost limits, data processing/region, secret rotation and live acceptance remain release gates.

EJ-006G.5 retains the installed Supabase JS SDK solely for the proposed narrow legacy contact adapter. The candidate uses a normal server-authenticated identity, not an admin API key. No new SDK, service account, secret, hosted SQL change or platform architecture adoption. See [contact authority review](ej-006g5-contact-authority.md).

## Android acceptance toolkit (EJ-006G.10H-M)

Retain node-appwrite 33.0.0 (BSD-3-Clause) and its existing Undici, JSON-bigint and bignumber.js
(MIT) dependency closure in the dedicated mobile lock. No additional runtime dependency or
authentication provider. Termux is an external native Android terminal runtime; Aegis is an
external authenticator option for the separately approved MFA phase. The Appwrite CLI and
Android SDK are reference/deferred only. See [source qualification and device gates](ej-006g10h-mobile-acceptance.md).

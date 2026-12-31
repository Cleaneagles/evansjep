# Evans Jep

**Builder. Creating lasting value and advancing God’s purpose.**

This repository supports Evans Jep’s independent intellectual platform. It provides an editorial site and a Git-based publishing system for thinking, research, work, ventures and journal entries. Evans Jep’s individual identity, PECTRAN and independently operated ventures retain separate identities.

The foundation includes the homepage, About, Thinking, Principles, Contact, Privacy and Accessibility. The public publication register is empty pending approval. Archives and detail routes become available as approved records are entered. Historical routes are documented in the [publishing guide](docs/editorial/publishing.md).

## Develop and verify

Requires Node.js 24 and npm. The npm lockfile is authoritative.

```sh
git clone https://github.com/Cleaneagles/evansjep.git
cd evansjep
npm ci
npm run dev
```

Ordinary builds are unindexed and do not expose synthetic review routes. For the full local engineering suite, explicitly opt in for both build and runtime: `EJ_LOCAL_REVIEW=true npm run verify` (or set the same local environment variable in your shell on Windows). Never deploy a local-review build.

The site builds without credentials. Copy `.env.example` to `.env.local` only for approved local review; keep contact disabled for ordinary development.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run format` | Format supported source files with Biome |
| `npm run lint` | Run Biome lint and accessibility rules |
| `npm run typecheck` | Run TypeScript |
| `npm test` | Run contact and publishing unit checks |
| `npm run verify:public-registers` | Reject ineligible records and editions in the real public JSON registers |
| `npm run build` | Verify public disclosure eligibility and compile the application |
| `npm start` | Serve the local production build |
| `npx --no-install playwright install chromium` | Install a local browser for testing |
| `npm run test:e2e` | Run browser, metadata, link, contact and axe checks against the built app |
| `npm run test:publishing` | Build and verify approved and draft fixture behavior in an isolated temporary application |
| `npm run verify` | Run lint, types, unit tests, build, browser checks and dependency audit |
| `npm run test:appwrite-live` | Fail-closed local preflight; see [isolated acceptance](docs/engineering/appwrite-acceptance.md) for explicitly authorized live tests |

Set `CHROMIUM_EXECUTABLE_PATH` to use local Chromium. See the [operations runbook](docs/operations/runbook.md) for preview and release boundaries.

## Architecture

- `app/` contains Next.js App Router pages, metadata routes and the contact endpoint.
- `components/` holds editorial layout, navigation and publication rendering. The design system extends the existing CSS base with paper, forest and stone tokens, variable fonts and responsive reading widths.
- `content/publications.json` is the approved public register.
- `lib/` contains schemas, metadata and server-only contact access.
- `tests/` contains synthetic fixtures and browser verification.

Read the [publishing guide](docs/editorial/publishing.md), [technology register](docs/engineering/technology-register.md), [security policy](SECURITY.md) and [contribution guide](CONTRIBUTING.md) before submitting changes.

## Non-payment platform review

The Engineering Library and Divine Architecture reading framework provide searchable learning routes and device-local bookmarks; My Library provides progress, export and clearing. The 2027 declaration includes SVG/PNG export; private spiritual notes remain in page memory. Books use an approved-only empty-by-default catalogue. Forum, collaboration, moderation, member library and complimentary grants have acceptance-only server contracts and are disabled pending live project authorization. See [workspace security](docs/engineering/non-payment-workspace.md). No payments or production deployment authorized.

## Editorial and knowledge operations (EJ-PLATFORM-002)

The isolated review candidate adds authoring and independent approval with immutable revisions, a published-only reading surface, consented account collection import/export and erasure, saved discussions and participation, inquiry correspondence, transactional decision audit and structured curricula. Public Git content remains unchanged. The new cloud-dependent capabilities are off by default until live acceptance passes. See [EJ-PLATFORM-002 architecture and acceptance](docs/engineering/platform-002.md); the publishing test now includes disposable synthetic editorial and library browser workflows.

## Isolated distribution and data lifecycle (EJ-PLATFORM-003)

Five knowledge landing pages now integrate the approved-only acceptance reading projection, with slug detail, category and full-text filtering, bounded MathML/ordered flow notation, and private manuscript/discovery separation. The consent-gated owner account data export includes additional app-owned profile, forum, inquiry and entitlement records without secrets or protected files. Full account deletion and hosted activation remain disabled. See [platform-003 engineering contract](docs/engineering/platform-003.md).

## Professional services and commercial operations review (EJ-006H)

The services catalogue connects structured, device-local enquiry preparation to a fictional client/founder workspace. The interactive preview exercises enquiry triage, proposal revision, non-binding scope confirmation, milestone rework/acceptance, example communication, reconciled illustrative billing allocations and an activity trail. All state is transient, the review route is available only in an explicitly opted-in local build and runtime, and no live authentication, payments, communication, customer data or provider resources are introduced. See [EJ-006H commercial architecture and release gates](docs/engineering/ej-006h-commercial-workspace.md).

## Contact authority acceptance (EJ-006G.5)

The review candidate replaces anonymous application inserts with a proposed server-authenticated, restricted RPC and transactional replay protection. The SQL is a review artifact and is tested only with synthetic fixtures in disposable CI. Contact remains off pending actual isolated database, abuse-control and operator acceptance. See [contact authority](docs/engineering/ej-006g5-contact-authority.md).

## Public release reconciliation (EJ-PUBLIC-RELEASE-001)

See the [public release plan](docs/operations/public-release.md). Public pages,
founder-approved media, discovery, local learning tools and professional-service
information are consolidated. Contact provider access remains source-locked
pending acceptance; hosted identity, payment and private workspace activation
remain excluded. The existing public hostname remains the default. Full CI,
visual and independent approval precede production release.

## Purposeful public experience (EJ-PUBLIC-EXPERIENCE-002)

See the [experience and open-source qualification](docs/engineering/ej-public-experience-002.md). The homepage is a practical orientation and the only full site directory footer. Registered public sections receive context-specific closing chapters and canonical sharing where suitable. Appearance and motion controls remain in the navigation menu. No new live services or production promotion.

## Official-domain origin reconciliation (EJ-OFFICIAL-ORIGIN-001)

The verified custom apex redirects to `https://www.evansjep.com`, so the source now defaults to that exact HTTPS origin for metadata, sharing and exports. Explicit legacy/apex overrides remain available for tested compatibility. See [the domain release procedure](docs/operations/official-domain.md) and [engineering candidate](docs/engineering/ej-official-origin-001.md). Hosted contact, identity and payments remain gated; this review does not authorize production promotion.

### Website Launch Kit (EJ-PRODUCT-001)

The `/templates` catalogue offers three original, editable static website
starters. Each template has a sandboxed live preview and exports a complete
offline ZIP (HTML/CSS, reusable project JSON, a tailored brief and a launch
guide). Drafts stay in page memory. No account, backend, hosting, checkout or
new dependency is required. See [product acceptance](docs/engineering/ej-product-001-website-launch-kit.md).

### Business Launch Kit (EJ-PRODUCT-002)

The `/products` catalogue connects independent users to the Website Launch Kit
and the new Business Launch Kit at `/products/business-launch-kit`. The latter
includes an editable working plan, evidence record, defined financial
assumptions, three sales scenarios, break-even and 12-month cash flow, a
self-reported checklist, local draft import/export and a seven-file ZIP.
Amounts are estimates entered by the visitor; exported CSVs are value
snapshots, not live workbook formulas. It requires no new dependencies,
account, payment, hosted storage or backend. See the
[product acceptance and model boundaries](docs/engineering/ej-product-002-business-launch-kit.md).

### Digital Commerce Launch Kit (EJ-PRODUCT-003)

The commerce kit at `/products/commerce-launch-kit` builds a genuine standalone
catalogue from up to eight user-provided products. It includes a responsive
storefront, interactive stock-capped basket, local order-request download, private
inventory and margin calculations, editable project JSON and spreadsheet-ready
inventory CSV. No live checkout, customer records or inventory synchronization
is introduced. See [product acceptance and boundaries](docs/engineering/ej-product-003-commerce-launch-kit.md).

### Brand Identity Launch Kit (EJ-PRODUCT-004)

The brand kit at `/products/brand-identity-kit` produces genuinely usable
brand artwork from visitor-supplied public identity details, a selected
starter mark and customizable colours and fonts. A private positioning brief,
contrast checks, seven editable SVG assets, offline guidelines, design tokens,
CSV and project JSON form a thirteen-file ZIP; two high-resolution PNGs are
prepared locally alongside it. The starter does not guarantee exclusivity,
name rights or trademark clearance. No new dependency or external account is
required. See [product acceptance](docs/engineering/ej-product-004-brand-identity-kit.md).

### Digital Marketing & Content Launch Kit (EJ-PRODUCT-005)

The marketing kit at `/products/marketing-launch-kit` joins a real campaign
brief to up to fourteen editable scheduled content slots, channel-specific
UTM links, local copy assembly, manual budget and performance calculations,
and a ten-file downloadable ZIP. The package includes an offline dashboard,
calendar CSV/ICS, captions, links, performance CSV and reusable project JSON.
It never publishes, measures visits, sends messages or spends money. No new
dependency or external account is required. See [product acceptance and
measurement boundaries](docs/engineering/ej-product-005-marketing-launch-kit.md).

### Professional launch packages (EJ-PRODUCT-006)

The five independent starter kits remain free. The
`/products/launch-packages` destination compares three proposed professional
service scopes, lets visitors specify project outcomes and readiness, and
generates a reviewed quotation enquiry and six-file local dossier. The
enquiry opens the established official email channel only at the visitor's
explicit action. No published prices, commitments, checkout, payment,
customer database or provider activation. See
[commercial packaging and acceptance](docs/engineering/ej-product-006-commercial-packaging.md).

### Commercial hosting readiness (EJ-PRODUCT-008)

Provider-aware build classification keeps previews and unknown builds unindexed,
and requires explicit local build and runtime opt-in for synthetic review. A
Netlify candidate adapter and disposable production-context fixture are provided;
no hosted account or DNS change is made. Contact and payment remain disabled.
See [hosting and payment readiness](docs/operations/commercial-hosting.md).

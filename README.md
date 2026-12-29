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

The site builds without credentials. Copy `.env.example` to `.env.local` only when using an approved test contact environment. Keep contact disabled for ordinary development.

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

The services catalogue connects structured, device-local enquiry preparation to a fictional client/founder workspace. The interactive preview exercises enquiry triage, proposal revision, non-binding scope confirmation, milestone rework/acceptance, example communication, reconciled illustrative billing allocations and an activity trail. All state is transient, the review route is unavailable in the Vercel production environment, and no live authentication, payments, communication, customer data or provider resources are introduced. See [EJ-006H commercial architecture and release gates](docs/engineering/ej-006h-commercial-workspace.md).

## Contact authority acceptance (EJ-006G.5)

The review candidate replaces anonymous application inserts with a proposed server-authenticated, restricted RPC and transactional replay protection. The SQL is a review artifact and is tested only with synthetic fixtures in disposable CI. Contact remains off pending actual isolated database, abuse-control and operator acceptance. See [contact authority](docs/engineering/ej-006g5-contact-authority.md).

## Commercial approvals review (EJ-006G.6)

Open **Explore proposal approvals** in the local project workspace for the operator, founder and client walkthrough. A separate assigned review uses the existing local acceptance session and transient fictional records. See [commercial approvals and verification](docs/engineering/ej-006g6-commercial-approvals.md).

## Persistent commercial journal (EJ-006G.7)

The assigned local member review requires a separately authorized isolated Appwrite journal and explicit synthetic genesis. See [schema, acceptance and rollback](docs/engineering/ej-006g7-commercial-journal.md). The public sample walkthrough remains fictional and transient. No hosted migration is included.

## Client registration and delivery review (EJ-006G.8)

Follow **Explore proposal approvals** in the local project workspace through registration, operator verification, founder activation and client milestone decisions. The walkthrough resets on reload. Assigned review uses the G7 journal with existing synthetic identities. See [onboarding, audit checkpoints and release assessment](docs/engineering/ej-006g8-onboarding.md).

## Staff sign-in and client membership (EJ-006G.9)

The assigned commercial review now requires Appwrite team membership checks and recent staff authenticator verification. Use a fresh synthetic dataset. See [configuration, hosted acceptance and recovery](docs/engineering/ej-006g9-identity.md). The sample walkthrough remains independent of Appwrite.

## Isolated passwordless activation (EJ-006G.10F)

The loopback-only Gmail activation candidate requires pre-existing exact synthetic accounts and a separate directory-read credential. See [OTP security boundary, local test setup and limitations](docs/engineering/ej-006g10f-otp-boundary.md). Leave the OTP and commercial flags disabled until the isolated provider gate passes.

## User-assisted local activation (EJ-006G.10G)

The isolated project now has two temporary narrowly scoped keys and three empty synthetic teams. Use the [private local activation procedure](docs/engineering/ej-006g10g-local-activation.md) and `npm run otp:local` on your trusted computer. `npm run otp:check` provides read-only identity preflight. No real provider session, OTP verification, MFA enrollment or commercial access is accepted yet.

## Android-only isolated acceptance (EJ-006G.10H-M)

The [Android toolkit and qualification procedure](docs/engineering/ej-006g10h-mobile-acceptance.md)
reuses the exact OTP boundary in a terminal-only, no-listener runner with a slim pinned dependency
closure. Run the offline doctor before entering any credentials. The actual Android device, user-assisted
Gmail sign-in and separate email verification, MFA enrollment/challenge, membership, journal isolation
and application integration are separate acceptance gates. No hosted review or production activation.

## Official domain readiness (EJ-006G.11)

The [domain cutover and security plan](docs/operations/official-domain.md) prepares
the purchased `evansjep.com` as the exact canonical apex while preserving the
existing Vercel address by default. The optional `EJ_CANONICAL_ORIGIN` setting
affects public metadata only. No DNS, deployment, Appwrite origin, email, OTP,
payment, or production configuration changes are authorized by this candidate.

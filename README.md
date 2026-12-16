# Evans Jep

**Thinking in systems. Building for what comes next.**

This repository supports Evans Jep’s independent intellectual platform. It provides an editorial site and a Git-based publishing system for thinking, research, work, ventures and journal entries. Evans Jep’s individual identity, PECTRAN and independently operated ventures retain separate identities.

The foundation includes the homepage, About, Thinking, Principles, Contact, Privacy and Accessibility. The public publication register is empty pending approval. Archives and detail routes become available as approved records are entered. Historical routes are documented in the [publishing guide](docs/editorial/publishing.md).

## Develop and verify

Requires Node.js 24 and npm. The npm lockfile is authoritative.

```sh
git clone https://github.com/evansjep/evansjep.git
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
| `npm run build` | Validate public records and compile the application |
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

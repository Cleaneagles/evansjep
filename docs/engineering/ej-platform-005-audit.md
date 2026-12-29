# EJ-PLATFORM-005 — Audit and implementation register

**Status:** Review branch initialized; implementation not yet verified.
**Production:** https://evansjep.vercel.app
**Canonical repository:** https://github.com/Cleaneagles/evansjep
**Review branch:** `review/ej-platform-005-cinematic-architecture`
**Base:** `main` at `b54a7e7fa633eae0f74d2349b7e8e57d57b3ddcd`

## Non-negotiable release boundaries

- Do not modify, deploy, or promote production from this work.
- Do not merge this branch into `main` without separate approval.
- Do not alter canonical Appwrite configuration, live payment behavior, authentication, production environment variables, or live data.
- Preserve the existing Next.js App Router, React, TypeScript, editorial publishing, and integration architecture.
- Do not invent biography, personal photography, published works, completed projects, or service capabilities.
- Generated architecture must be identified as conceptual/editorial imagery, never as a photograph of a real property.
- Keep authentic founder photography separate from architectural editorial assets.

## Repository baseline

The default branch uses Next.js 15, React 19, TypeScript, Node.js 24, Biome, unit tests, Playwright, and a production build. The existing verification script includes lint, type checking, unit tests, build, browser tests, member-review checks, and a dependency audit.

Existing visual/media infrastructure includes `CinematicBackground`, `EnvironmentHero`, `MotionPreference`, `signatureMedia`, `founder-media`, and the existing media directory. Reuse and extend these only after reviewing their contracts and existing tests.

## Source and media inventory findings

- The current `main` already contains the founder section rail and footer consolidation represented by PR #12; its branch is stale relative to `main` and must not be merged.
- `main` already has an architectural media collection in `public/media/`, including a desktop hero video/poster and the existing chapter images. These are the starting point for visual inventory, not proof that the 16 requested assets exist.
- PR #20 adds three large PNG founder portrait files and references additional WebP founder photographs. Its own provenance note describes AI-assisted restoration. Keep these assets separate from the new architectural collection and require a founder-facing visual/provenance review before adopting them.
- PR #20's `lib/site-config.ts` removes several old ecosystem claims and narrows the public institutional description. This is directionally aligned with the current project mandate, but verify the actual current institutional relationships and canonical links before porting.
- The current main `app/layout.tsx` already uses Instrument Serif and Manrope and contains the consolidated footer/navigation. Do not replace this architecture wholesale.

## Existing founder work reconciliation

### PR #12 — EJ-FOUNDER-005

- Open draft pull request.
- Its head branch `review/ej-founder-consolidation-005` is 11 commits behind `main` and has zero commits ahead in the current compare result.
- Its visible diff includes an earlier biography consolidation, but the branch is not a safe integration base.
- The founder section rail/footer changes visible in this PR are already present on `main`; treat the PR as historical review context and do not merge the stale branch wholesale.

### PR #20 — EJ-012A

- Open draft pull request from `review/ej-012a-personal-heritage`.
- Its head is 6 commits ahead of `main`, 0 behind.
- Current compare reports 28 changed files, including biography content, founder-media references, cinematic hero behavior, motion preferences, homepage styling, and tests.
- This is the current candidate for selective reconciliation. Its source changes have not been merged into EJ-PLATFORM-005. Port only reviewed, needed changes after verifying founder content, asset provenance, current route contracts, and tests. Do not merge the branch wholesale.
- Do not assume its Vercel preview is available or production-equivalent until independently tested.

## Approved visual system

- Obsidian: `#111519`
- Graphite: `#29343C`
- Architectural Steel: `#637D8A`
- Platinum: `#CBD3D7`
- Refined Ivory: `#F4F3EF`
- Typography: retain the established Instrument Serif and Manrope where already installed and appropriate; verify actual font loading before changing font declarations.
- Preserve the exact homepage headline: “Entrusted with purpose.”
- Preserve the supporting line: “Pursuing understanding, cultivating possibilities and creating lasting value.”
- Preserve: “Rooted in Christ.”

## 16-image architectural collection

The complete naming, intended placement, composition direction, delivery formats, provenance requirements, and acceptance checklist are specified in [the architectural asset register](../assets/ej-platform-005-architectural-collection.md).

**Asset state at branch initialization:** no new EJ-PLATFORM-005 image masters or derivatives have been created or verified. Existing media must be inventoried before any asset is replaced. No external image should be used without documented license and source.

## Implementation sequence

1. Inventory current source, media files, navigation, footer, route map, Vercel project configuration, tests, and active PR review state.
2. Reconcile PR #20 selectively against the current main branch; document accepted, rejected, and deferred changes.
3. Produce and provenance-check all 16 distinct architectural image masters, then responsive desktop/mobile derivatives.
4. Integrate palette and typography tokens, image delivery, cinematic hero, navigation, ten homepage chapters, consolidated biography, and footer.
5. Progressively refine existing destinations without removing functionality or changing institutional relationships.
6. Run repository lint, typecheck, unit tests, production build, Playwright, member-review checks, dependency audit, and the requested responsive viewport/accessibility checks.
7. Publish only a review deployment from this branch if the existing Vercel project permits an isolated preview without changing production configuration.

## Verification matrix

Required viewport widths: 320, 375, 390, 430, 768, 1024, 1440, and 1920 pixels.

Required checks: WCAG 2.2 AA-oriented accessibility, keyboard navigation, semantic landmarks, screen-reader labels, image loading/fallback, video autoplay and mobile behavior, reduced motion, data-saving behavior, Core Web Vitals, navigation integrity, metadata, TypeScript, build, and regressions.

No check is considered passed until its command or browser result is recorded with date, environment, and outcome.

## Reconciliation decision

1. Do not merge PR #12; its relevant founder navigation/footer work is already on `main`.
2. Do not merge PR #20 wholesale yet. Its media and biography changes require independent review, and the PR's own notes state that full build/browser verification has not passed.
3. Reuse the existing main-branch architecture, typography, and editorial components. Selectively port only the changes that close a documented EJ-PLATFORM-005 requirement.
4. Preserve the existing `public/media/` collection while mapping it against the 16 requested image roles. Do not claim that the collection satisfies the new asset list until every image is inspected and mapped.

## Current verified execution record

- Review branch created from `main`: yes.
- Production changed: no.
- `main` changed: no.
- EJ-PLATFORM-005 architectural images generated: no.
- Website source implementation completed: no.
- Vercel review deployment created: no.
- Automated verification run in this environment: no.

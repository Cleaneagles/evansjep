# EJ-PROGRESSIVE-NAVIGATION-001

Review-only continuation of merged cinematic opening PR #36. Baseline `78db617c36bb9cf0501af4d0a89dee0fbfa85628` on `review/ej-public-experience-003`; its engineering workflow #52785688042 succeeded. No edits to the homepage copy, media, footer, existing routes, contact authority, backend or production settings.

## Interaction

The existing signature white masthead, name-led identity, deep petrol Work CTA and floating obsidian panel remain. Founder, Insights, Explore and Focus open dedicated second-level views inside the same panel; PECTRAN and Contact remain direct destinations. Native nested HTML disclosures provide mouse, keyboard and no-JavaScript operation. All navigation returns to the root; Escape closes the outer disclosure with focus restoration. The root resets on close, and outside pointer dismissal is available. The existing Search, Library and Account utilities remain accessible in every view. Appearance, background motion and website information have a separate Display preferences view. Submenu transitions obey system and site motion preferences. Destination paths are existing public routes; no new data surfaces or claims introduced.

## Acceptance

Existing menu tests were updated to exercise the intentional change in navigation depth while retaining their route, preference and accessibility assertions. Added responsive, keyboard, no-JavaScript and axe tests. Verify the exact review branch with the complete engineering CI and protected preview before founder and independent acceptance. Do not merge or promote without the appropriate approval.

## Native disclosure acceptance correction

The first full browser run (52790174781) passed 91 tests, failed 14 and skipped 10. All 14 failures stopped at a locator that incorrectly assumed a native HTML summary always has the implicit ARIA button role. The ARIA in HTML specification explicitly distinguishes native summary semantics across user agents and prohibits overriding the role of a summary that labels its parent details. The correction is test-only: locate the visible native summary, retain keyboard focus, open/close, route, no-JavaScript, and axe assertions. The approved application source, styles, media and production configuration are unchanged. See https://www.w3.org/TR/html-aria/#el-summary. A fresh complete CI run and the release-branch production fixtures must pass before release.

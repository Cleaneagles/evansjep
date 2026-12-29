# EJ-PLATFORM-005 — Media integrity review

**Review date:** 2026-12-28  
**Pull request:** https://github.com/Cleaneagles/evansjep/pull/21  
**Review branch:** `review/ej-platform-005-cinematic-architecture`

## Findings

The initial `architectureSrc()` implementation appended descriptive Pexels page slugs between the CDN photo ID and the `.jpeg` filename. Pexels page slugs are not part of the canonical CDN image path. This could cause the remote image request to fail and activate the local fallback unintentionally.

## Change applied

- Removed the descriptive slug map from `lib/architecture-collection.ts`.
- Standardized CDN paths as `/photos/{id}/pexels-photo-{id}.jpeg`.
- Preserved the existing responsive widths, query parameters, source attribution and local media fallbacks.
- Added a Playwright acceptance test that waits for all 12 homepage architectural images to resolve to a non-zero natural image width and validates that their final source is either a canonical Pexels CDN path or an existing local media fallback.

## Verification status

- Previous PR head `63d239fa72db762048c1fb68a60f7f89758688b2`: GitHub Engineering checks completed successfully, including `npm run verify`, publishing tests and repository-history secret scan.
- The previous workflow's media-provenance verification step was skipped.
- The new CDN-path correction and image-resolution test are committed after that CI run. They must receive a fresh successful workflow run before being treated as verified.
- A review Vercel deployment was previously reported Ready. The updated branch needs its own deployment confirmation and visual inspection.
- External image URLs could not be independently fetched from this execution environment. The new browser test is intended to verify actual image resolution in CI.
- The 16 source candidates still require individual visual inspection, source/license record review and third-party property/trademark assessment. The three user-supplied reference screenshots are direction-setting references, not proof of licensing for those photographed buildings.

## Release boundary

No merge to `main`, production deployment, Appwrite configuration change, payment activation, authentication change or production environment-variable change was performed. Keep PR #21 in draft until the new CI run, preview inspection, image provenance review and content reconciliation are complete.

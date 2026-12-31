# EJ-006G.11 — official domain readiness

> **Current candidate:** follow the final observed production reconciliation below. The earlier apex-preferred plan is retained only as historical context; the present candidate uses www as the canonical default, with apex → www routing unchanged. No DNS or hosting change is authorized.

## Scope and authority

The owner reports purchase of `evansjep.com` through Spaceship on 29 December
2026. Read-only Vercel inspection confirms that the existing Evans Jep project
has only `evansjep.vercel.app` attached and verified. The apex and www domain
configuration checks report external Spaceship nameservers and misconfiguration
relative to Vercel. These are observations, not proof of registrant verification.
Project protection covers all except custom domains. No custom domain is attached
to a preview or acceptance branch. The candidate disables its own automatic Git
deployment. The independent cutover candidate (#32) was based on deployed main. This public
release candidate carries the same metadata authority, with the existing Vercel
origin retained. Domain adoption remains a separate operation after public release.
Recheck the active deployment and branch before release.

Proposed addresses:

- Canonical public website: `https://evansjep.com` (apex).
- `https://www.evansjep.com`: redirect to the apex after verification.
- Keep `https://evansjep.vercel.app` available through transition; consider a
  path-preserving redirect only after the approved production cutover is stable.
- Keep preview and acceptance access separate; the Android toolkit remains local
  and has no hosted public domain.
- PECTRAN and independent ventures retain their separate identities and domains.

## Engineering candidate

`EJ_CANONICAL_ORIGIN` accepts only literal HTTPS apex or the existing Vercel origin.
Absent or empty configuration preserves the existing origin. Invalid values fail
the build rather than silently accepting a hostname. No Host or forwarded header
determines public metadata. The existing shared identity drives canonical page URLs,
Open Graph, JSON-LD, sitemap and RSS. Preview noindex logic is unchanged. Neither
the public metadata setting nor domain ownership is authentication authority.

CI tests the default build and a second local build configured with the new apex,
including canonical metadata, social URLs, sitemap, RSS, legacy routes and
noindex/security headers. No external domain requests, provider calls or live
messages are needed for synthetic tests. No new dependency.

## Separately authorized cutover

1. Confirm founder and independent signoff on the production source and existing
   release gates. Capture the exact current production deployment, existing domain
   assignment, current DNS record set (privately), and a rollback deployment.
   Confirm owner control of the registrar with email verification, MFA and recovery.
   Do not request passwords, recovery codes, authentication secrets or OTPs in chat.
2. Obtain explicit approval for production domain assignment and DNS edits.
   In Vercel select the existing Evans Jep project, add apex and www to production
   only. Refresh the project-specific DNS recommendations and any TXT challenge;
   use those exact current values, not a guessed universal A or CNAME target.
   Keep Spaceship authoritative; make only necessary changes, preserving MX, SPF,
   DKIM, DMARC, other TXT records and unrelated subdomains. Do not transfer or
   change nameservers as a shortcut. Verify ownership and HTTPS certificate validity
   for both hostnames; check DNS propagation independently. Do not use force or
   remove another project's domain assignment.
3. Only after authorized release of the candidate, set the metadata origin to
   `https://evansjep.com` for Production only and build the precise approved source.
   Verify the production deployment is intended before promoting. Validate
   canonical pages, Open Graph, JSON-LD, sitemap, robots, RSS, public assets,
   accessibility, redirects, HTTPS, security headers and public service availability.
   www redirects to the apex with path and query preserved. Leave existing production
   Vercel hostname available until rollback is no longer required.
4. Confirm that local review/account/administrative routes cannot use hosted
   identity flags or accept live credentials. Keep Appwrite production configuration,
   contact enable flags, OTP, membership, journal and payment switches unchanged.
   Review any future Appwrite platform/origin and contact allowlist changes separately.
   Cookies and device-local library items do not automatically migrate across
   origins; do not silently copy sessions, private storage or browser identity.
5. After stable verification, consider an approved permanent redirect from the
   former public Vercel address, and submit the new sitemap to verified search
   properties. No mailbox or custom-domain mail routing is configured by this work.
   Distinguish public site cutover from the independent live security gates.

## Rollback

Before any change record the current DNS/redirect/configuration and active production
deployment. If health, protection or canonical verification fails, stop the rollout.
Restore the preceding origin config and approved deployment; reverse only DNS
records and domain changes from this cutover, preserving unrelated entries.
Assess cache/propagation lag and verify the old URL and security controls. Do not
enable a gated feature or downgrade auth to fix routing. No real data migration,
Appwrite writes, DNS mutations, Vercel settings changes or live OTPs in this candidate.

## 30 December 2026 — domain preparation and review candidate

The owner reconfirmed the Spaceship purchase. Read-only Vercel configuration checks
for apex and www report `launch1.spaceship.net` and `launch2.spaceship.net`,
external DNS and a mismatch with Vercel's expected records. The project domain
list still contains only verified `evansjep.vercel.app`. These observations do not
establish registrar account access, registrant email verification or an HTTPS
certificate for the new domain. Do not copy provisional DNS recommendations
blindly: refresh them after explicitly authorized production assignment.

Use Spaceship's Advanced DNS to edit only the records Vercel then recommends.
Official references: [Spaceship domain management](https://www.spaceship.com/domain-management/)
and [Vercel custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
Retain Spaceship nameservers and registration; there is no need to transfer
the domain. Obtain a private snapshot of existing DNS records first.

PR #34's review head adds a separate disposable production-mode CI job using
the apex, with the existing legacy-origin production fixture retained. Both
origins exercise metadata, robots, sitemap, RSS, worksheet download and hosted
security denials. The roadmap worksheet receives the authoritative origin
through the server-rendered page rather than the browser hostname or a hardcoded
legacy URL. No production environment variable, custom domain assignment, DNS
record, authentication, payment, or mailbox has been changed. Full exact-head
CI and independent review are required before proceeding.

## Remaining evidence gates

Actual registrar ownership verification, exact authoritative DNS snapshot, production
deployment identity and source, live routing/TLS, crawlability and manual Android
acceptance are not established by this branch. M4/M5/M6 still require their own
user-assisted and independent acceptance and authorization.

## 30 December 2026 — observed production reconciliation (EJ-OFFICIAL-ORIGIN-001)

Production is READY at `bc72299898d71ff0f4352bb9d721d8d705c5a328` following the explicitly authorized PR #35 release. Vercel reported both custom domains verified; `evansjep.com` redirects 308 to `www.evansjep.com`. The prior apex-preferred proposal above is historical, not the observed routing. The live HTML still used the legacy Vercel URL, and the production metadata environment override was absent. Keep the current redirect direction and DNS unchanged.

The review branch makes the verified www origin the source default, shares the exact origin allowlist between metadata and public share URLs, and retains both prior exact literals as compatibility overrides. It uses the existing identity for Open Graph, JSON-LD, sitemap, RSS, worksheets and public share links. The origin is never inferred from request headers and cannot authorize contact, accounts or other providers. Noindex rules and approved-only publication eligibility are unchanged. Legacy production-mode checks and an unset-origin official-domain fixture are both exercised in CI. Do not change hosted environment variables: the default needs none. No registrar transfer, DNS mutation, redirect change, provider writes, production promotion or main merge is authorized by this review.

Upon separate release authorization and independent review, verify the current main SHA and rollback deployment, merge the exact candidate and stage its production build. Confirm canonical URL, Open Graph, JSON-LD, robots, sitemap, RSS, worksheet and share URLs use `https://www.evansjep.com` and that apex redirect, public navigation and hosted contact/identity denials remain intact. Keep the previous deployment available. Search Console property verification and sitemap submission require a separately authorized verified account; no indexation or search ranking is guaranteed.

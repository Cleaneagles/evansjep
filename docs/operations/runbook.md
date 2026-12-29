# Operations and controlled release

The canonical source repository is `Cleaneagles/evansjep`. At the baseline, main was `e66d8616fae4cb448515b240071b1180ca535158`. The Vercel review deployment uses this repository. Existing production predates the current source linkage. Use the actual production deployment record when reviewing changes or preparing recovery.

The branch-specific Vercel configuration disables automatic Git deployment for `foundation/evans-jep-identity`. The deployed project reports Vercel Authentication enabled for all except custom domains. Non-production builds add noindex headers and block crawlers in robots.txt. GitHub remains a public disclosure surface.

The review configuration explicitly selects the Next.js framework preset and `.next` output directory. This removes dependence on the project settings. Do not interpret a READY deployment or a completed build as a successful website smoke test: verify HTTP responses on the exact candidate hostname, including `/`, `/media`, `/ventures`, and `/now`, before any release. On 19 December 2026 the prior preview `dpl_APpub4MYpyZdUjkW57Riy8R7R8Hj` was READY with a successful Next.js build, but its root fetch returned a Vercel 404. A subsequent preview `dpl_DQev93cbD3qdodTtTa9Zf8eCd5Jv` compiled the candidate successfully but failed with `NEXT_OUTPUT_DIR_MISSING`: Vercel was looking for `dist` instead of Next.js's generated `.next`. The explicit output directory corrects that mismatch; a fresh healthy protected preview is still required to confirm the repair end to end.

## Contact

The candidate contact path remains opt-in via `CONTACT_ENABLED` and the proposed server-only writer/abuse-control configuration. No legacy anonymous insert or public credential fallback is used by the candidate. Vercel previews cannot enable it. The contact endpoint limits and validates the request before calling the provider. The API distinguishes invalid input and service unavailability. Provider details and message bodies are excluded from error responses and application logs.

The checked-in SQL enables row-level security. The historical hosted policy and active database permissions are unverified. Before enabling contact, use an approved environment to verify insert-only access, absence of public reads, retention, human monitoring and a persistent abuse control. Confirm the correspondence destination and privacy disclosure with the founder. No live email or contact submission is part of this foundation review.

## Recovery

Capture the current production deployment and source before release. Verify production branch tracking and authorization, then record the exact approved commit. Keep the prior READY deployment available as a rollback candidate. If a separately authorized release fails, roll back in Vercel to the recorded candidate and verify domains and route health. Investigate build failures in Actions and Vercel logs. Avoid sharing logs that contain personal information.

Vercel lists the existing site URL, application name and Supabase project ID, URL and anonymous key variable names in production and preview. The historical contact adapter used that URL and anonymous key; the review candidate no longer uses them. The contact enable switch was absent during inspection. The verified domain is `evansjep.vercel.app`, which supplies canonical URLs. Project-level build overrides and production branch tracking were unavailable in the project response. Domain adoption, production changes, observability integrations and retention decisions are separate approvals.

### EJ-006G.4 contact gate

The review branch now additionally requires a configured production-only shared abuse-control provider before the contact form can be enabled. See [commercial intake security](../engineering/ej-006g4-contact-security.md). Leave CONTACT_ENABLED=false; do not configure live secrets or enable production contact until a separately approved isolated acceptance proves the old anonymous insert cannot bypass the guarded route. The provider is proposed and unprovisioned. Preview remains disabled.

### EJ-006G.5 authority gate

The [restricted writer candidate](../engineering/ej-006g5-contact-authority.md) requires an approved dedicated Supabase Auth identity and private RPC/grants, a separate idempotency HMAC key, operator authority and isolated live acceptance. Do not apply candidate SQL to a hosted project or configure credentials without separate approval. Disable contact and revoke the allowlist for rollback; never restore anonymous inserts as fallback.

### EJ-006G.7 commercial journal

The [commercial journal review](../engineering/ej-006g7-commercial-journal.md) requires a separately approved isolated table, dedicated key, fixture assignments and explicit seed. Hosted review remains disabled. Disable EJ_COMMERCIAL_REVIEW or revoke the dedicated key to close access; preserve existing journal records for review. No production migration or reset is authorized.

### EJ-006G.8 onboarding

See [client registration and recovery](../engineering/ej-006g8-onboarding.md) before exercising assigned review. Disable EJ_COMMERCIAL_REVIEW and restart to stop access. Preserve the journal and trusted audit evidence. G7 cannot replay the new actions. Do not downgrade against a dataset containing G8 events.

### EJ-006G.9 access recovery

Disable commercial review and restart before changing assignments. Preserve the existing configuration securely with its journal and independent checkpoints. Reassignment invalidates the journal binding. Use a fresh synthetic dataset for new assignments. See [identity checks and recovery](../engineering/ej-006g9-identity.md).

### EJ-006G.10F local passwordless activation

Use the [OTP boundary and acceptance checklist](../engineering/ej-006g10f-otp-boundary.md). Disable EJ_OTP_REVIEW and restart to invalidate outstanding process-local challenges. If a provider session was already minted, revoke it through the approved isolated project administration. No hosted OTP activation, journal seeding or public release is authorized by this review.

### EJ-006G.10G local activation and cleanup

Follow [the user-assisted local launcher procedure](../engineering/ej-006g10g-local-activation.md). Use a new clean checkout, build before entering any credentials, and keep secrets in the dedicated process rather than an environment file. Restrict review to loopback; close the process, revoke the two short-lived acceptance keys and revoke any synthetic sessions after use. Leave the three teams empty and journal review disabled until the actual identity, MFA and organizational gates pass.

### EJ-006G.10H-M Android-only review

Use the [mobile qualification and activation procedure](../engineering/ej-006g10h-mobile-acceptance.md).
No network listener, public tunnel or automatic hosting. The doctor uses no credentials;
live activation requires separate approval and explicit per-role participation. Stop on incompatible
runtime, provider ambiguity or cleanup failure. Independently inspect/revoke acceptance sessions and
keys after use; leave MFA, organizational authorization, journal and production gated.

### EJ-006G.11 official domain

Follow the [official domain cutover plan](official-domain.md). The purchased apex
is not yet connected. Keep the existing public origin by default; the new
allowlisted metadata configuration is tested with a local noindex build.
Separately authorize production routing, environment settings, TLS, and release.
No custom hostname may expose a protected review or local identity workflow.

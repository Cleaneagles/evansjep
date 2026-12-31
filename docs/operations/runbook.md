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

### Public release reconciliation

Follow [the public release and rollback procedure](public-release.md). Do not
promote the acceptance stack to release the public site. The contact provider
has a source-level denial in this candidate and all member/authorization
features remain isolated. Keep the existing origin until separately authorized
[domain cutover](official-domain.md).

### Official-domain reconciliation

The authorized public release (PR #35) is live on the verified custom domain. The current redirect direction is apex to www. Follow the current reconciliation section of [the official-domain procedure](official-domain.md) rather than the historical apex-preferred proposal. The new origin default is independent of authentication or contact authority. Release and rollback still require the exact candidate, full checks and separate authorization.

### Commercial-hosting candidate

See [the commercial hosting and payment readiness procedure](commercial-hosting.md).
Do not connect a new host, set the production indexing flag, or change DNS until
separately authorized. Rebuild local-review fixtures with `EJ_LOCAL_REVIEW=true`
and use the same flag at runtime; no local-review artifact may be hosted.

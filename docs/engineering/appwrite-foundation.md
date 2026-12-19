# EJ-APPWRITE-002 — Verified Appwrite foundation

Execution date: 2026-12-16. Scope: Evans Jep only. This branch is not authorized for production deployment.

## Verified infrastructure

- Project: Evans Jep, ID `6b227c8b00256d8a12d4`, region `nyc`, API `https://nyc.cloud.appwrite.io/v1`.
- Database: `evans_jep_core` (serverless TablesDB, status ready).
- Three tables: `member_profiles`, `publications`, `purchase_entitlements`.
- All tables have empty table permissions and row security enabled. No client role can currently read or write rows. The schema uses indexed identifiers; relationship validation is not yet implemented.
- Storage: one bucket (ID `publication_covers`, display name **Protected Publications**), `fileSecurity=true`, empty permissions, encrypted and antivirus-enabled, maximum 50,000,000 bytes, PDF/EPUB only. Its original ID is retained after repurposing it for private books.
- A second bucket creation was rejected with `additional_resource_not_allowed`: storage bucket plan limit reached. Publication covers must continue through approved Git/editorial assets until additional capacity is separately approved.
- Anonymous authentication disabled and confirmed by a subsequent project read. Email/password, email OTP, magic URL, invite, JWT and phone methods remain enabled. No OAuth provider is configured.
- No Auth users, teams, functions, independent environments or project variables were found. Only `localhost` is registered as a web platform. No paid database specification or add-on was enabled.
- Appwrite account-scope inspection returned 401; project-scoped operations succeeded.

## Boundary and status

This is a **fail-closed infrastructure foundation**, not a live member application. No account creation, password-recovery UI, payment processor, verified entitlement issuance, forum, user library, storage download proxy, or admin workflow has been implemented. No synthetic user accounts, confidential content or books were uploaded. Private spiritual journals, prayers and reflections remain device-local.

Appwrite row permissions must not be broadened until ownership checks, session validation and authenticated negative tests are implemented. Never grant `Role.any()` access to purchase_entitlements or private publication files. Server-only entitlement verification and an authorized download flow are prerequisites to selling digital content; do not trust client-supplied payment references or entitlement status.

The `member_profiles.user_id` and `purchase_entitlements.user_id` values reference Appwrite Auth identities. `purchase_entitlements.publication_id` references the Publications row ID. These are currently logical identifiers, not enforced foreign-key relationships. Application-layer ownership and referential validation must be added before any writes are enabled. There are no real data rows.

## Application integration

The repository still uses Next.js App Router and Supabase in `app/api/contact/route.ts`; **retain this integration** without migration. No Appwrite SDK or server credentials were introduced in this package. `lib/appwrite/config.ts` provides non-secret resource IDs and a fail-fast environment check. Keep server API keys in server-only configuration, never `NEXT_PUBLIC_*`, and never commit credentials.

Expected public configuration:
- `NEXT_PUBLIC_APPWRITE_ENDPOINT=https://nyc.cloud.appwrite.io/v1`
- `NEXT_PUBLIC_APPWRITE_PROJECT_ID=6b227c8b00256d8a12d4`

Before enabling member features: register an approved website platform domain; assess Appwrite email delivery, abuse protections and MFA; add official Appwrite browser and server SDKs and update the npm lockfile; implement session-aware authentication and account recovery; implement server-only authorization and verified payment reconciliation; test cross-account reads, mutations, download denial and revocation; run the repository's lint, typecheck, tests, build, browser and audit checks.

## Planned expansion, subject to testing and limits

Forum threads, replies and moderation; bookmarks; reading progress; Engineering Library; Divine Architecture; annual My Word declarations; ideas and professional collaboration; business inquiries; editorial roles and audit trails. Do not create these tables before application contracts and access-control tests exist.

## Verification evidence

Connected Appwrite project reads returned the database, its three tables with available columns/indexes and empty permissions, the single private storage bucket, and updated auth method status. GitHub confirmed the implementation branch and repository write permissions. Local install, typecheck, lint, test, build and browser verification were **not run** by the connector-only workflow; they are not claimed as passing.

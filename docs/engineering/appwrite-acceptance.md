# EJ-APPWRITE-004 — isolated member acceptance

## Precondition and target

The canonical project is `6b227c8b00256d8a12d4` (NYC). It is not a test target. The Free organization plan has no native Appwrite project environments, includes two project slots and now has two projects after founder-authorized EJ-APPWRITE-004B provisioning. **Evans Jep Acceptance** (`evans-jep-acceptance`, NYC) exists, but the connected plugin returns HTTP 401 region/access for its authenticated services. No acceptance schema or policy hardening has been verified. It must contain synthetic fixtures only. Do not populate the canonical project, use a paid addon, migrate data, or repurpose an unrelated project.

Copy only the verified schema, not data. Keep the production project and policies unchanged. The isolated project must have:

- A localhost Web platform; email/password authentication enabled and anonymous authentication disabled. Set session duration to 604800 seconds, session limit to 5, password minimum to 12, password dictionary and breached-password enforcement for users/sessions enabled, and password change invalidation enabled.
- Database ID `evans_jep_core`, three enabled TablesDB tables with row security and no table permissions. Mirror all canonical types, required constraints, sizes and indexes.
- `member_profiles`: required string user_id (36), display_name (120), private visibility (16); optional bio (1000); unique user_id.
- `publications`: slug, title, summary, status, format, cover_file_id, private_file_id; mirror canonical required/optional types and sizes, unique slug and status index. Approved-only catalogue projections omit file identifiers and permissions. The public Git-based editorial register is unchanged.
- `purchase_entitlements`: user_id, publication_id, status, source_reference; unique composite user_id + publication_id; no member write permissions. No real payment/entitlement issuer.
- Bucket ID `publication_covers` (protected publications), PDF/EPUB only, 50 MB maximum, file security, encryption and antivirus enabled, no bucket or individual fixture-file permissions.
- No production credentials, publications, users, emails, journals or correspondence are copied.

Read back all permissions, indexes, enabled state and policies before acceptance. The connector is operator OAuth; it is not a member session or application API key. Key listing was denied by the current OAuth scope. Do not attempt to reveal secrets via the connector or put them in reports.

## Secure local configuration

Provision short-lived, distinct project-scoped keys through an approved secret manager or an authorized operator's local secure environment. Verify the scopes in the console and expire/revoke keys after the acceptance window. Never place key values in Git, CI variables for pull requests, messages, command history, recordings or logs.

| Local environment variable | Required scopes | Use |
| --- | --- | --- |
| APPWRITE_SESSION_KEY | sessions.write | SSR session creation |
| APPWRITE_PROFILE_KEY | rows.read, rows.write | Private profile handler |
| APPWRITE_CONTENT_READ_KEY | rows.read, files.read | Approved-only projection and download |
| APPWRITE_ACCEPTANCE_FIXTURE_KEY | users.read, rows.read, rows.write, files.read, files.write | Acceptance-only synthetic fixture issuer; not given to Next or browser |

API scopes are project-wide, not table/bucket-specific. Do not reuse the fixture key in application runtime. The existing canonical public configuration defaults may remain unchanged: the application review clients now exclusively select the exact isolated project ID when both local-review and acceptance flags are explicit; the old canonical client path has been removed. Hosted deployment remains disabled. No user-controlled endpoint override is supported.

Set the two **unused** synthetic member email addresses in `EJ_ACCEPTANCE_EMAIL_A` and `EJ_ACCEPTANCE_EMAIL_B` via the approved local mechanism. Each must be a destination the operator owns/controls (distinct aliases are acceptable); set `EJ_ACCEPTANCE_EMAILS_CONTROLLED=true` only once verified. Controlled mail links are pasted in the interactive terminal without echo; no link is fetched or stored. Never send verification/recovery requests to third parties. No automatic mail or provider-admin verification bypass is used.

## Reproducible execution

1. Build locally with `npm ci && EJ_LOCAL_REVIEW=true npm run build` (set the local flag in your shell on Windows). Install Chromium via Playwright or use a verified local binary (`CHROMIUM_EXECUTABLE_PATH`).
2. Run `npm run test:appwrite-live` without flags to verify the fail-closed preflight. Expected exit status 2, fixed BLOCKED diagnostics, no provider calls.
3. Only after project, schema, policy, email and key approval, set `EJ_LOCAL_REVIEW=true` and `EJ_APPWRITE_ACCEPTANCE=true` securely and execute `npm run test:appwrite-live -- --run` in a private interactive terminal. The runner starts Next locally on loopback port 4184, refuses known hosted/CI/debug environments, and never writes to the canonical project. The operator supplies mailbox links only to the hidden prompt. The fixture issuer and mailbox variables are not passed into the app/browser.
4. The runner prints PASS only after positive/negative checks execute against Appwrite; failure aborts dependent gates. It validates authorized profile and download operations, email recovery, provider password policy, denial of direct private data/URLs, catalogue projection, unauthorized ownership/entitlement/role attempts, revocation, session eviction and observed short-duration session expiration. It compares downloaded bytes to a tiny valid synthetic PDF. A negative authorization test accepts only 401/403/404 for resources proven to exist, not rate limits or general server failures.
5. Review fixed-label results and remotely read back fixture metadata and policies. A failed or blocked gate must not be treated as provider acceptance. The harness is prepared but unproven against actual live populated resources until an authorized run completes. The app uses the same account UI and handlers as the locally verified package, with a separate exact project target.
6. Synthetic accounts, rows and harmless files remain for audit; no project, data, or file cleanup is performed automatically. Only sessions are revoked. Use new controlled aliases on the next run; never test against actual members. Separate authorization is required for cleanup.

## Release boundary

The local suite (lint/types/unit/build/browser/publishing/audit) and remote GitHub CI are separate from live acceptance. Do not add the live runner to PR CI. Do not begin real payment activation or release member features until live authentication, cross-account authorization and protected delivery pass. Durable abuse controls, hosted Secure cookies, enrollment policy, elevated-role MFA, payment reconciliation, revocation race/streaming behavior and retention are still pre-release work. Spiritual journals, prayers and reflections remain device-local.

## Optional EJ-PLATFORM-002 live security acceptance
The unchanged isolated target now has additional optional platform gates. With the authorized operator-managed secrets and controlled unused email addresses in the environment, explicit EJ_PLATFORM_ACCEPTANCE=true and the prerequisites in [EJ-PLATFORM-002](platform-002.md), run the built app through `npm run test:appwrite-live -- --run --platform`. The optional role key (users.write) is used only for the two newly created verified synthetic identities and is not inherited by the web app; cleanup must be independently checked. This run remains blocked by the current OAuth/region issue; no provider calls or role mutations were made in the blocked preflight. Full account closure and private media are not enabled.

For EJ-PLATFORM-003, the same opt-in platform runner adds approved-only editorial route visibility/withdrawal, ancestry rejection and owner account export. Provision the isolated `inquiry_messages.owner` index as well as existing required indexes before running. Use the same nine independently scoped credentials and two controlled unused test email addresses. No new key or provider project is needed. See [platform-003](platform-003.md). The live runner and actual record permissions are unverified until execution succeeds.

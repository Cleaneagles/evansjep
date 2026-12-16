# Appwrite integration — EJ-APPWRITE-003

The dedicated Evans Jep project is verified: `6b227c8b00256d8a12d4`, NYC, `https://nyc.cloud.appwrite.io/v1`. See [foundation baseline](appwrite-foundation.md) for EJ-APPWRITE-002 provisioning history. The Appwrite MCP OAuth connection is operator access and is not an application credential.

## Local-only implementation

Next.js server routes use the official pinned `node-appwrite@33.0.0` SDK. In the browser, the local account interface uses same-origin JSON requests, not an Appwrite administrative client. No browser SDK is required for this server-mediated design. This package does not change public navigation, checkout, or Supabase contact integration.

The local review gate requires `EJ_MEMBER_REVIEW=true`, an exact loopback HTTP origin in `EJ_MEMBER_ORIGIN`, and absence of Vercel hosting indicators. Always bind the review server to loopback, never expose it through a tunnel, and use synthetic identities only. It is off by default; hosted activation requires a reviewed code change. This controls **application routes**, not Appwrite's direct Account API. Appwrite email/password authentication remains enabled; direct enrollment policy must be reviewed before release.

Configuration follows `.env.example`. Do not set real keys in that file. Use server-only secure provisioning into the local environment after a development environment and authorized credential delivery exist:
- `APPWRITE_SESSION_KEY`: sessions.write only, for the SSR session response.
- `APPWRITE_PROFILE_KEY`: rows.read and rows.write, only used by the private-profile handler.
- `APPWRITE_CONTENT_READ_KEY`: rows.read and files.read only, used by downloads.
- `NEXT_PUBLIC_APPWRITE_ENDPOINT` and `NEXT_PUBLIC_APPWRITE_PROJECT_ID`: non-secret configuration, pinned to the canonical project.

Appwrite API key scopes apply across project resources in their scope; separate keys reduce capabilities but are not table-specific. Do not provision or expose a key through chat or use an operator key as an app credential. No keys were created in this package.

Routes:
- GET/POST `/api/member/auth`: session summary, signup, login, logout, verification and recovery. Account sessions are checked on each member request; no credentials are returned in JSON. Session cookie is HTTP-only, SameSite Strict, bounded by expiry and seven days, and deliberately not Secure only because HTTPS/hosted activation is prohibited. Verification/recovery redirect is fixed to loopback, callback token removed from browser address bar; account page uses no-referrer/no-store. Email delivery and callback links still need provider testing.
- GET/POST `/api/member/profile`: verified owner only. Row ID and user_id derive from authenticated Account; existing ownership is checked; strict validation blocks role, owner and visibility changes; private owner verified-read grant only.
- GET `/api/member/download/[publicationId]`: requires verified, enabled identity, exactly one fresh active entitlement for that user and publication, approved PDF/EPUB metadata and validated file identifier. No public storage grant, no download token or private file ID in response; attachment bytes returned with no-store. No endpoint issues entitlements. The initial local proxy buffers files (bucket maximum 50 MB); evaluate bounded streaming, concurrency and revocation race semantics before hosting.

## Live authentication policy (configured and read back)

Seven-day sessions (604800 seconds); at most five sessions; 12-character minimum password; common-password dictionary and compromised-password checks enabled (users and sessions); password change invalidates sessions. Anonymous authentication remains disabled. No user accounts or role assignments were created. No billing changes.

## Release blockers

- No separate Appwrite development environment was found, no app credentials, and no secure credential delivery path has been configured. Do not use real member data or silently create a paid environment.
- Verify real signup/login, email delivery, verification/recovery, signout and revocation; verify Appwrite scope names and authorization with two synthetic accounts in isolation.
- Require durable rate limits for login, signup, email/recovery, data mutation and download concurrency. API-key session creation may bypass Appwrite's provider rate limit; local review is not suitable for Internet exposure.
- Production HTTPS Secure cookies, session rotation/expiry, cross-browser callback security, enrollment policy, MFA for elevated roles, access revocation, monitoring, retention/export/deletion procedures, platform domain and deployment approval are separate gates.
- Establish audited server-controlled payment reconciliation and entitlement issuance/revocation; verify payment provider and product configuration separately. No commerce activation.
- Verify private files with actual synthetic uploads, direct access denial, member A/B isolation and purchase revocation before any protected publications.
- Current plan allows one bucket: use the existing private `publication_covers` bucket (display Protected Publications), and keep public editorial assets in Git.
- Keep spiritual journals, prayers, personal reflections and drafts device-local; professional inquiries and correspondence require separate restricted workflows.

No team, function, table, bucket, payment, environment or hosting deployment was added in EJ-APPWRITE-003.

## EJ-APPWRITE-004 update

The local review provider path is now restricted to the exact dedicated acceptance project and requires an explicit acceptance flag. Canonical project requests are not permitted by the local application review clients. See [isolated acceptance](appwrite-acceptance.md) for target, provisioning prerequisites, opt-in live test runner and release boundaries. The public editorial catalogue remains Git-based; the local-only acceptance catalogue projects approved metadata without file IDs.

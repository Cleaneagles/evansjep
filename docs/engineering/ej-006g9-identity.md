# EJ-006G.9 — Staff sign-in and client organization review

## Review scope

The assigned commercial routes remain loopback-only and use the NYC Evans Jep Acceptance project. The walkthrough uses fictional in-memory records. This change adds a challenge for an already enrolled authenticator. Enrollment, recovery codes, service keys and team administration stay outside the browser workflow. No new dependencies.

The account screen responds to Appwrite's additional-factor requirement. The server creates and completes a TOTP challenge with the current session. It accepts one six-digit string and keeps the challenge ID on the server. Failed attempts clear the input. Neither the code nor a session secret belongs in a URL or application logs.

## Synthetic assignments

Use the four distinct verified identities in [G7](ej-006g7-commercial-journal.md) and the team and membership variables in .env.example. The order of operations is important. Confirm the assignments before initializing a fresh synthetic dataset.

| Seat | Team | Required confirmed membership |
| --- | --- | --- |
| Operator | Staff | ej-operator |
| Founder | Staff | ej-founder |
| School | School | owner |
| Community | Community | owner |

Keep staff team ownership with a separate administrator. Staff holding both decision roles or the owner role are denied. Each identity must match its assigned membership ID and team. A team owner role establishes authority within the synthetic team only. Independent review of real organization ownership remains open.

The server uses the session client for user, session and membership queries. Staff require MFA enabled, the totp factor and a successful challenge less than 30 minutes old. Sign out and sign in again after expiry. This window is a review default. A missing factor, unknown timestamp, disabled identity, impersonation, membership mismatch or provider error denies access. Recheck before writing and before returning a projection. Provider revocation and inserting a journal row are separate operations. A revocation during the final write can still race.

## Acceptance sequence

1. Restore only the isolated project if paused. Confirm its region, synthetic identities, enrollment, roles and table configuration. Never substitute the production project. Check the [G7 table specification](appwrite-commercial-journal-schema.json).
2. With local acceptance enabled, seeding disabled and a separate table metadata read key in APPWRITE_COMMERCIAL_INSPECT_KEY, run `node scripts/verify-commercial-table.mjs --inspect`. This reads only the table definition. Confirm key scopes independently. Verify that direct access by member sessions is denied in the isolated project.
3. Prepare new fixture data using the G7 procedure with all seven team and membership variables present. Confirm an older or reassigned dataset is rejected. Keep the G8 checkpoint separately.
4. Exercise wrong code, successful challenge, expiry, sign-out, role removal, unconfirmed invitation, wrong organization and simultaneous decisions. Confirm actual session factors and timestamps. Use only synthetic accounts. Record redacted results and the tested commit. Hosted acceptance and independent review remain outstanding.
5. On access loss disable commercial review, revoke affected sessions through authorized administration and preserve history. Use the approved separate authenticator recovery process. Verify reenrollment before staff access resumes. Never weaken the factor checks during recovery.

G9 binds organization configuration to the journal digest. Older rows require the matching previous reader in isolation. Do not overwrite, reseed or downgrade existing data. Preserve previous bindings and checkpoints. Use a fresh dataset ID after a configuration change. No automatic migration, immutable external archive or live recovery exercise is included.

## Verification

The 36 local Node 24 commercial checks passed with `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/commercial-{approvals,identity,journal,review,workspace}.test.mts` in Bash. The built application review tests include malformed input, origin checks, missing session and an intercepted browser challenge. See the pull request for results.

References include [Appwrite MFA](https://appwrite.io/docs/products/auth/mfa), [session fields](https://appwrite.io/docs/references/cloud/models/session), and [team membership](https://appwrite.io/docs/references/cloud/models/membership).

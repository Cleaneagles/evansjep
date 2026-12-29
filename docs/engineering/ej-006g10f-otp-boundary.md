# EJ-006G.10F — Passwordless activation security boundary

## Status and authority

Incremental local engineering review over the G10E candidate (`588cabe4b26f465cd377f5d892d4fd42bdfaae8e`). Its Engineering checks workflow passed. The isolated NYC acceptance project reports active; the Appwrite OAuth connector cannot read its users, teams or tables because of missing project scopes. That is not evidence of an identity or session passing. No new provider account, key, email, session, journal row, payment or deployment was created in this phase.

## Threat controls

Appwrite's [Email OTP documentation](https://appwrite.io/docs/products/auth/email-otp) explicitly describes an account-creation fallback when the email is not registered. The activation service must never intentionally invoke that path. Both request and exchange first check the exact assigned user ID, exact distinct Gmail alias and active status against the existing directory with a dedicated isolated users.read key. A delete/reassign racing the final provider call remains possible; do not administer fixture accounts while testing. Successful OTP alone does not establish verified email, team membership or staff MFA.

Four assigned IDs and four distinct plus tags at one private Gmail inbox are required. This is not independent mailbox or separation-of-duties assurance. Keep actual addresses, IDs, API keys, codes and session secrets outside Git and logs. The directory and session credentials must be different; their actual scopes require independent inspection.

Only an explicit same-origin loopback request issues a code. A current session cookie requires sign-out before starting or completing another identity. The coordinator retains provider token IDs in process memory, gives the browser only a random HTTP-only same-site nonce, binds it to the selected role, user and alias, rejects concurrent issue/exchange, enforces a one-minute per-role resend cooldown, ten-minute local challenge maximum, five exchange attempts and single use. Provider rate limits remain authoritative. A process restart clears the pending state. An unexpected returned session is not installed; revocation is attempted without logging the secret. Cookie installation failure also attempts revocation. Review Appwrite independently if this cleanup is uncertain.

The coordinator is deliberately bounded to four roles and one local process. It is not a distributed authentication service or persistent abuse-control system. The server key can bypass provider client rate limits: never expose this review to a network or use it with real clients. The existing MFA and commercial read/write controls remain unchanged.

## Before interactive testing

1. Confirm the existing four synthetic accounts, exact aliases, active status and team assignments through the isolated Appwrite console. Do not create accounts through the OTP route. Avoid changing identities during the exercise.
2. Privately supply the exact fixture aliases and IDs, the read-only users.read key in APPWRITE_OTP_DIRECTORY_READ_KEY and the existing narrowly scoped session credential in APPWRITE_SESSION_KEY. Confirm both belong to acceptance only. Keep other credentials and journal seeding disabled.
3. Enable the three review flags described in [G10D](ej-006g10d-otp-acceptance.md) in a private ignored local environment file. Start a single local process bound to 127.0.0.1. Open /account/otp-review; never deploy or publicly tunnel this endpoint.
4. Test one role at a time: explicitly request the email, enter its code locally, inspect the member's identity and verification status, sign out, repeat. The founder participates directly; never ask for codes in chat. Use a fresh staff authenticator verification and confirmed roles before enabling commercial review.
5. Verify wrong account, wrong code, expiration, replay, cooldown, disablement, role mismatch, provider failure and session cleanup. Record only sanitized results. No real client data. Disable review and revoke synthetic sessions when finished.

## Verification

Dependency-free local tests: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/otp-*.test.mts`. The suite uses fixtures and an injected clock and provider interface; no email or live authentication is exercised. The existing local HTTP integration suite adds disabled, cross-origin and malformed request checks (including injected email/token ID). Exact commit CI and interactive provider acceptance are separate gates. Keep the branch draft and production unchanged.

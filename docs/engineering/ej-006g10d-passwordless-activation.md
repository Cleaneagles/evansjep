# EJ-006G.10D — Passwordless activation: implementation gate

Status: **policy and test foundation only**. No OTP emails were sent and no identity was verified in this increment.

## Existing evidence and constraints

- Four synthetic Appwrite accounts exist in the NYC `evans-jep-acceptance` project. They were created without passwords and have not completed email verification or MFA.
- The current local account interface implements password login, email verification callbacks and TOTP challenge completion. It **does not** implement an Email OTP request-and-session exchange.
- The existing account route uses `publicAccount()` and `loginAccount()` scoped to the acceptance project; hosted activation must remain disabled.
- The four Gmail plus aliases all reach one mailbox. They test account separation, **not independent mailbox control**.

## Required implementation before sending any email

1. Add a local-only `/account/activate` page with role selection from the four exact aliases. Display a clear notice that the email code is entered locally, never in a chat, URL, analytics event or log.
2. Implement a server-only request endpoint using Appwrite's documented Email OTP token operation and a verify endpoint that exchanges the submitted code and returned user ID for a session. Confirm SDK 33.0.0 method signatures before implementing. Do not use admin verification overrides or invent credentials.
3. Enforce per-alias and per-source abuse limits before sending mail, uniform responses for eligible aliases, strict JSON size/content type, origin and host checks, no caching, and no logging of codes, token secrets or session cookies. If an abuse-control dependency is unavailable, fail closed.
4. Bind a pending OTP attempt to a short-lived HttpOnly SameSite=Strict cookie. Require an exact role-to-email binding; never trust a client-supplied Appwrite user ID or session secret. Apply bounded expiry and single-use semantics. Account for replay and multiple tabs.
5. On successful exchange, use the existing server-only session cookie and independently check the verified Appwrite account ID against the assigned synthetic identity. Require actual email verification where Appwrite does not automatically mark Email OTP login verified.
6. Require user participation on their computer and Android Gmail. After login, enroll an authenticator separately for the operator and founder and verify a fresh MFA challenge. Do not store recovery codes in the repository or chat.
7. Run browser and provider acceptance with four distinct sessions: cross-client reads and writes denied, revoked session rejected, MFA-required staff decisions blocked until challenge completion, email failure and expired OTP fail closed.

## Release and rollback

This increment adds only the pure policy module, tests and this acceptance plan. It does **not** send email, create users, change teams, configure provider keys, seed the journal or activate a route. Keep `EJ_ACTIVATION_REVIEW` unset/false. No Vercel preview or production deployment is authorized. Require separate code review and a passing exact-SHA CI before enabling a local OTP endpoint. Restore a prior review commit to roll back the policy files.

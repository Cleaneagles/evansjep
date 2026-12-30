# EJ-006G.4 — Contact abuse control and human review gate

Status: review-branch implementation; no live provider configuration, database changes or release authorization. The existing local synthetic commercial workspace is unchanged.

## Controls staged

- Reject unknown payload fields and unsolicited honeypot content. The honeypot is a low-cost heuristic, not bot verification.
- Before any database insert, reserve three shared quotas in one Redis EVAL operation: 100 global, five per IP, three per normalized email, each in a ten-minute fixed window. These are initial conservative design assumptions, not measured traffic thresholds. An exhausted quota yields 429; missing configuration, untrusted IP, unavailable provider or an unexpected response yields 503. Failed writes still consume reservations; no automatic retry. A provider outage blocks correspondence.
- Use only the Vercel-managed single-IP header, not arbitrary forwarded IPs. IPv6 text is normalized; IP rotation, NAT/shared addresses and distributed abuse remain limitations. Do not enable on a self-hosted implementation without separately validated ingress identity.
- Keys contain a dedicated HMAC pseudonym, not raw email or IP. Pseudonyms are still potentially personal data; approve region, retention, processor terms, logging and key rotation. Keys expire after 600 seconds. The global key contains no personal data. No raw message or email is sent to Redis.
- Only the exact HTTPS Upstash REST origin shape is accepted; redirects fail, no cache, two-second request timeout. Keep the dedicated write token and independent random HMAC secret server-only. No store has been provisioned. Upstash REST and Lua support were reviewed from [provider documentation](https://upstash.com/docs/redis/features/restapi) and the trusted header from [Vercel request headers](https://vercel.com/docs/headers/request-headers).
- Form locks submission while pending and reports success only for the expected 201 + success response. Failure preserves the fields.
- Preview and non-Vercel environments cannot enable real correspondence under this implementation. CI calls only synthetic mocks; no external network call is needed for the new unit tests.

## Hard release blockers

The historical Supabase browser-visible anonymous credential is not a secure route-only write authority. A direct insert allowed by its database policy would bypass every application quota. Do not enable real contact until a separately authorized backend migration removes anonymous/public direct inserts and introduces a least-privileged server-only write authority (or approved replacement adapter). Do not place a broad administrative service-role key in a browser bundle or use it merely to bypass RLS. Verify grants, policy, provider region and explicit data retention. Merely setting environment variables is not approval.

Independent acceptance must include:
1. Verify the exact deployed Vercel ingress rejects forged IP and normalizes legitimate clients. Test the real approved isolated shared Redis store with concurrent requests from two instances, including 100/5/3 caps, expiry, timeout, token rejection, restart, key rotation and malformed response. Assert no positive reservations beyond quotas.
2. Verify direct anonymous insert, read, update and delete are denied; the approved restricted server writer can insert, but cannot read, alter or delete historical records. Confirm no credentials, message or IP leak in logs and no real contact data is used.
3. Test real route status codes 201/400/403/413/415/429/503, no insert on every rejected path, no duplicate from double click, retained text on failed submit, keyboard and screen-reader feedback. Add distinct duplicate/idempotency handling before offering guaranteed retries.
4. Approve provider cost/usage and edge request limits. Application quotas do not prevent malicious requests reaching the function/Redis or causing economic denial of service; separately configure approved edge abuse controls. Consider a real anti-bot challenge only after accessibility and privacy review.
5. Human-only workflow: authorized operator reads an accepted enquiry, verifies it is legitimate and non-confidential, requests clarification if needed, prepares a versioned proposal with exact scope/exclusions, currency, validity and approval, obtains independent review, then sends only after founder authorization. Scope acknowledgement is not a signed agreement. No automatic quote, billing, project activation or notifications. Existing EJ-006H fixtures illustrate this lifecycle without persistence; they do not establish operational authority.
6. Record isolated evidence, independent review, rollback and founder approval. Keep CONTACT_ENABLED=false until all blockers pass. No live emails, payments, provider setup or production infrastructure modifications are authorized here.

Test command for the changed standalone code:
`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test lib/contact.test.js tests/contact-origin.test.mts tests/contact-security.test.mts`.
The complete repository CI remains a separate gate.

The existing engineering workflow is enabled on the commercial acceptance branch; branch-specific Vercel Git deployment is disabled in the checked-in configuration. Actual hosting project enforcement and full CI state still require verification. No release or deployment was initiated.

# EJ-PLATFORM-002: isolated editorial, account library and workspace operations

## Release boundary
The verified Appwrite acceptance metadata is active in NYC, organization 6b227c0d001307f7442c. The organization membership list reports one confirmed owner. The OAuth console connection is hosted at cloud.appwrite.io/v1. Service reads in the acceptance project (including project keys) still return 401 general_access_forbidden (region/endpoint); the organization project-key list independently returns 401 general_unauthorized_scope, missing organization.projects.keys.read / keys.read. Current-account read also lacks account scope. The same connector can read canonical project service totals; do not change its regional settings or use it for tests. The organization owner must verify the acceptance project in the Console, regional endpoint and authorization grant, and reauthorize the minimum scopes needed for administration. The actual root cause of the region failure has not been established. No project, key, table, row, account, bucket or file was created or modified in either project by this package.

Official implementation references: [Appwrite API keys](https://appwrite.io/docs/advanced/security/api-keys), [permissions](https://appwrite.io/docs/advanced/security/permissions), [TablesDB transactions](https://appwrite.io/docs/products/databases/tablesdb/transactions). The documented Free transaction limit is 100 operations; new transactions stage at most three writes. Server SDK 33.0.0 includes the required row, transaction and Users methods. Live availability, effective limits, ACLs and conflict behavior remain to be verified.

## Service controls and permissions

| Service | Gate and server-only credentials | User authority |
| --- | --- | --- |
| Editorial | EJ_EDITORIAL_REVIEW, APPWRITE_EDITORIAL_KEY (rows.read/write) | Verified ej-editor creates and manages own records; ej-admin reviews independently and publishes/archives. Both cannot approve their own work. |
| Account-owned collection | EJ_LIBRARY_REVIEW, APPWRITE_LIBRARY_KEY (rows.read/write) | Verified session owner; no owner/role accepted from body; every mutation checks expected revision token. Admin closure queue projects only account ID and date. |
| Forum/inquiries | EJ_WORKSPACE_REVIEW, APPWRITE_WORKSPACE_KEY (rows.read/write) | Verified membership for participation; ej-moderator or ej-admin reviews discussion states, ej-admin alone reviews inquiry/administrative audit. ej-restricted label blocks ordinary posting/edit/report, not eligible appeals. |
| Complimentary grant | EJ_COMPLIMENTARY_REVIEW, APPWRITE_COMPLIMENTARY_KEY (users.read, rows.read/write) | Verified ej-admin only, independent target; issue/revoke + success audit staged together. |
| Existing profile and protected delivery | Existing keys and review flags | Existing owner and entitlement authorization unchanged. |

All gates require EJ_MEMBER_REVIEW=true, the exact loopback origin, EJ_APPWRITE_ACCEPTANCE=true and the exact dedicated project; hosted environments are deliberately denied. Mutations additionally require exact same-origin request headers and strict Zod payloads. API responses are private/no-store. No credential should be committed, included in logs or transferred to the browser. Appwrite project API key scope is broader than an individual table; use separate keys, server-only handling and independent infrastructure inspection before enabling. Roles are provider-controlled labels assigned only through an authorized operator procedure. No in-app privilege assignment or arbitrary member deletion exists.

## Proposed isolated schema (not provisioned)

All new tables belong to evans_jep_core. Enable row security; no table-level grants, no direct client row permissions. All writes server-mediated. Provision the three original workspace tables described in non-payment-workspace.md first. Newly necessary tables:

| Table | Required columns | Indexes / identifier |
| --- | --- | --- |
| editorial_revisions | slug varchar(80), revision integer, payload mediumtext (serialized validated revision and private manuscript) | unique slug+revision, query slug+revision descending; deterministic SHA-256-derived row ID from slug/revision |
| member_collections | owner varchar(36), closure_at varchar(40, empty if none), payload mediumtext (serialized private collection) | owner (unique, row ID is owner), closure_at |
| inquiry_messages | inquiryId varchar(36), owner varchar(36), direction varchar(16), body varchar(2400), at varchar(40) | inquiryId; no direct member reads |
| workspace_audit | actor varchar(36), operation varchar(40), resourceId varchar(36), resourceKind varchar(16), at varchar(40), outcome varchar(16) | resourceKind+resourceId, at; server-generated ID |

Mediumtext deliberately accommodates 18,000-character Markdown (including Unicode), and a maximum 250 account bookmark records. Inspect actual Appwrite column limits and index availability on Free before provisioning. Existing collaboration status allows strings of 16 characters; "discussion-requested" is longer, so provision the acceptance inquiry status column at 24 characters or safely migrate a previously created acceptance schema. No canonical schema change. No new storage buckets or files; private authoring material is database-only, media-record/edition types are metadata only. A future media pipeline must use a private bucket, content-type/size/rights checks, scanning and independent approved-public projection; do not serve file IDs or drafts via public URLs.

## Editorial operations

Fourteen supported content types share structured Markdown, attribution, metadata, references, related slugs, topics, Scripture references and classification. Normal Markdown (GFM, code blocks, tables); raw HTML/images excluded. Formula/diagram text or accessible code blocks are supported; rich equation/diagram rendering and media uploads are not included. Slugs are unique and immutable after creation. Each mutation appends the full validated revision with an actor, operation and timestamp; uniqueness prevents conflicting revisions. Private versions are not in source code or public discovery. Review requires independent admin, evidence reference and explicit review attestation (founder consent, rights, accuracy, Scripture context where relevant). Founder consent itself is a human approval requirement, not automatically established by entering a reference. Publication selects only the latest published, approved revision whose scheduled time has arrived. A revision or archive withdraws a prior published version. Scheduling is read-time, no background job or email. The local-only reading surface is not indexed and does not change the existing approved Git catalogue, RSS, static book delivery/edition mapping or established authored pages. Those specialized content integrations and an immutable public release snapshot require later controlled work.

## Account library lifecycle

Account records contain only validated references to known public lessons, approved publications, Scripture subject links and published discussions, integer progress, saved/updated timestamps, text/reading mode preferences and optional closure-request date. Import requires affirmative consent and transmits only known resource IDs and progress; duplicates merge by maximum progress, unknown/withdrawn resources omitted. Source browser records are untouched. No free-form notes, prayer, journal, reflection, private manuscript or correspondence is copied. Owner snapshot has a random revision token; Appwrite transaction checks ownership/version and stages replacement or erasure. Closure request is separately visible to administrator as ID/date only; no destructive closure execution is enabled. Export covers available library items and preferences, not a complete identity or correspondence export. Unavailable discussions/publications are omitted from output. Erase explicitly removes the owner collection row, not local storage or account-wide data. No real member data used. Preferences persist but currently do not apply a global reading theme.

## Workspace, moderation and audit

Editing returns the owner's content to pending review. Rejected/hidden records can be appealed; independent moderators can publish or restore according to parent state. An ej-restricted label is independently assigned by authorized operator; no app grants it. Participation history is owner-filtered. Correspondence is in-app only, owner or administrator, available in review/discussion-requested/accepted, disabled after closure. Inquiry transitions are explicit; no partnership or NDA implied, no external forwarding or email. Administrative mutation and successful audit row are committed in one transaction; audit stores actor, operation, target, time, outcome, never message body, credentials or spiritual content. Editor revision history itself is the editorial decision record. Workspace forum/inquiry and correspondence lists page through at most 1,000 rows per query, failing closed on capacity rather than returning silently truncated data. Workspace audit lists latest 100 records; immutable provider-level audit, failed-attempt audit, historical pagination, end-to-end transactional conflict tests, audit retention and moderation parent/child concurrent state checks are still outstanding. Provider API keys can mutate rows, so service controls are not a tamper-proof audit guarantee.

## Lifecycle policy (proposed; not activated)

- Manuscripts and revision history: retain only as needed for editorial provenance, rights and correction; reviewed archives not exposed; private data subject to documented removal request.
- Member library: owner erasure available behind acceptance gate; full account closure requires confirmation of identity, revocation of sessions, inventory/export of all personal records, review of entitlements and records requiring legitimate retention, anonymization or deletion of forum/inquiries/messages where permissible, audit minimization, and documented verification. Never claim erasure of all data from a library-only operation.
- Inquiry correspondence: do not solicit secrets; review and close; obtain founder-approved retention/deletion schedule before production. No automated cleanup yet.
- Audit: retain minimal actor/operation/target/time/outcome under an approved retention schedule; restrict read to admins. No regulatory compliance claim.
- No spirit-related private text or logs. No retention jobs, bulk deletion, external mail service, commerce or billing activated.

## Verification

The isolated publishing harness builds a disposable application with synthetic approved/draft content and fixture-only routes using the real editorial and account-library domain services. It uses synthetic headers solely on those temporary routes and is never installed in the real application; ordinary build verifies real fail-closed API denial. The fixture runner exercises actual browser form interactions and domain rules but not Appwrite API or provider ACLs.

After access recovery, provision only the exact tables on the dedicated Free acceptance project. Verify credentials and direct-API denial. Existing live runner supports optional platform gates:
```sh
npm run build
npm run test:appwrite-live -- --run --platform
```
Requires all previous controlled-email/TTY preconditions, EJ_PLATFORM_ACCEPTANCE=true, nine distinct narrowly scoped keys (original four, four application keys above, APPWRITE_ACCEPTANCE_ROLE_KEY with users.write authorized solely for synthetic label assignment). Role key remains outside application child environment. Only the two newly created verified synthetic users can be temporarily labelled; runner attempts cleanup even on failure; operator must confirm label cleanup. The fixture issuer needs rows.read/write, users.read and files.read/write; confirm scopes and Free quotas in the Console. Never provide secrets in chat. The runner rejects unconfigured/CI/hosted environments; report actual BLOCKED/FAIL/PASS and retain synthetic fixtures under approved retention. Full identity deletion, all-record export, live media, detailed audit retention, rich rendering and complete production integration remain separate release gates.

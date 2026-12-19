# EJ-PLATFORM-003: isolated editorial distribution, member export and moderation assurance

## Release boundary and provider access

Inherit platform-002 and the approved-only public Git registers. The canonical project is read-only, and the only supported live-test target remains the existing NYC project `evans-jep-acceptance`. Do not change billing, create another project, expose keys or activate payments. No production deployment or branch merge. Provider reads remain blocked by 401 general_access_forbidden (NYC service access); organization key reads independently lack organization.projects.keys.read and keys.read. Browser fallback reaches a sign-in screen, not authenticated console evidence. An operator needs to inspect the existing project, confirm region, organization permissions and Free quotas, and authorize narrowly scoped access. No login or recovery credentials in conversation.

## Functional distribution

All five knowledge landing pages add an acceptance-only server-rendered reviewed-content section, with exact mapping:

| Destination | Editorial types |
| --- | --- |
| Insights | essay, research, quotation, collection |
| Books | book, edition (metadata and reading only) |
| Engineering | technical article, engineering lesson, learning pathway |
| Divine Architecture | biblical study, Scripture reference, character study |
| My Word | annual declaration |

The public reading snapshot is computed server-side from the latest independently approved, already published, time-eligible revision; archive/revise withdraw it. Related links resolve only within that snapshot. The reader searches title, summary, author, body, topics and Scripture, filters by section and content type, and links to stable slug detail routes. All acceptance routes are unindexed, and the five landing pages now render dynamically to prevent a build-time cache from freezing the local review switch. The exact loopback Host and isolated environment gate remains; access fails closed. No provider content enters static Git registries, RSS, sitemap or social metadata. No book/edition record confers entitlement or contains a file identifier. Approved content still requires actual founder approval and rights review before production distribution. No new founder material was authored or published.

The shared Markdown renderer handles GFM and only HTTPS inline links (unsafe or relative links are plain text). Raw HTML and remote image embedding are disabled. Fenced `ej-flow` blocks accept 2–8 distinct ordered text labels (each at most 100 characters); diagram is semantic ordered list with visible node boundaries. Fenced `ej-equation` blocks use a restricted token grammar: decimal numbers, ASCII identifiers, operators + - * / =, parentheses, Unicode ≤ ≥ −, integer powers with ^. Output is native MathML and a plain-text transcript. This is a bounded notation renderer, not LaTeX, a math evaluator, a general graph language or proof of mathematical correctness. Malformed/custom blocks render as escaped preformatted text. Editorial preview and reader use the same renderer. No external rendering service or new production dependency.

## Consent-based member data export

`POST /api/member/data-export` requires the existing exact same-origin mutation gate, verified session, `EJ_MEMBER_EXPORT_REVIEW=true`, library and workspace acceptance capabilities, and the existing profile/content keys. It accepts only `{"action":"export","consent":true}`; no owner, target, role or arbitrary query is accepted. Provider reads are scoped to the current session owner; every returned record owner and correspondence/inquiry association is checked a second time. The response is private/no-store, with a renewed session identity check immediately before sending. A per-account minute-slot limit uses the existing workspace_rate table. The UI creates a downloadable JSON file (no server export file, no email). Multiple provider calls are not a single atomic cross-table snapshot; simultaneous edits can change the view, and missing provider sources or integrity failure return no partial export.

| Exported | Boundary |
| --- | --- |
| Account identifier/name/email and verification flag | From verified session; no secrets, labels or session tokens |
| Private profile | Exact owner ID, user_id integrity check; 404 is absent, other failures reject |
| Library | Visible bookmarks/progress/preferences and closure-request date; unavailable resource count only |
| Owned forum records, including reports/hidden records | Own submitted content/status, no other members or operator identity |
| Owned inquiries and correspondence | Owner- and parent-scoped; member-visible messages only |
| Entitlement history | ID, publication ID, status, created/updated time, never private file ID or source reference |

Maximum 10 pages of 100 rows per table, 4 MiB serialized response; exceeding a bound fails closed. Existing user-defined resources and keys are reused. Require an additional **owner index on inquiry_messages** in the isolated schema, in addition to inquiryId. Confirm indexes on forum/inquiry owner and entitlement user_id; no provider schema was modified. Explicit exclusions appear in the JSON and UI: provider logs/backups, operator-only audit, third-party content, protected files, unpublished manuscripts, local bookmarks and spiritual reflections. This is application-account export, not regulatory compliance or complete provider export.

## Forum ancestry and concurrency

Published forum view now obtains one published category list and rejects unreachable/cyclic replies. Before a reply/report or reply-publication, validate a bounded full chain of published ancestors from the target to thread (maximum 12 guard records). The Appwrite adapter stages permissions-only touches and rereads exact ancestor and target snapshots inside the same transaction as insertion or moderation/audit, without rewriting stale status values. The design is intended to reject stale state and concurrent mutation; provider treatment of permissions-only staged updates must be verified before activation. At most 15 writes per guarded operation, below the previously documented Free 100-operation transaction bound; actual quota, transaction isolation and conflict behavior require provider acceptance. Paginated reads of public records are not a transactional snapshot. Existing independent moderation, actor-based restriction and audit rules remain.

## Account closure and storage release gates

The current closure request/cancel and admin queue remain; do not equate a request, library erase, or application export with full deletion. Before enabling destructive actions, decide retention categories and dates, verify identity and step-up, export remaining permitted data, independently approve a deletion/anonymization plan, revoke sessions, disable account access, perform idempotent per-resource cleanup and verify every result. Retain minimal audit/entitlement evidence only under approved policy, not as an indefinite blanket exception. Never delete real user data in isolated tests; use synthetic accounts only. Do not introduce spiritual reflection persistence.

Media asset upload/publishing, file scanning and private bucket authorization remain blocked pending actual isolated access, rights and retention policy. Do not upload sample founder books or use publicly reachable URLs for protected editions. Operator role assignments remain outside the application until a reviewed independent role-change protocol and actual denial tests exist; no app-self-service role elevation. No new provider service, bucket, table or project in this package.

## Verification

Run `npm run verify`, `npm run test:publishing` and `npm run test:appwrite-live -- --platform` for fail-closed preflight. The disposable fixture build substitutes synthetic projection data and data-export handlers only in a temporary copy; it uses existing real domain projection/validation plus UI, not provider ACLs. The ordinary build never trusts fixture headers. The opt-in live runner now includes the owner data export gate, direct data rejection and approved reading visibility/withdrawal; the runner's explicit controlled-mail, synthetic-only, exact target, nine distinct keys and interactive TTY prerequisites remain. Actual live account, storage, provider authorization, transaction and full deletion acceptance must pass before activation. No payments.

# EJ-006H — Commercial workspace and acceptance architecture

## Purpose and release status

EJ-006H extends the approved EJ-006G professional services catalogue. The public-facing service and enquiry experience remains intact; the new review links lead to a **synthetic client and founder workspace**, not an authenticated account or live CRM. It is available in local development and Vercel Preview only. On a Vercel production deployment, links are omitted and the route returns not found. It is excluded from indexing and sitemap, has private/no-store headers, and cannot write to the existing contact, Appwrite, email or payment services. No new dependency, production change, account, real customer record, payment key, provider table or third-party integration is included.

## Five public benchmark sources — functional research, not copied interfaces

Reviewed 2026-12-29. Evidence is vendor-published product and help documentation, not a logged-in security or performance audit. Select and adapt workflows, not proprietary UI, copy, assets or claimed compliance.

| Benchmark and primary source | Pattern selected | EJ-006H adaptation |
| --- | --- | --- |
| [HoneyBook](https://www.honeybook.com/) and [pipeline guidance](https://help.honeybook.com/en/articles/9055367-8-steps-to-get-set-up-for-crm-success) | Lead pipeline and client lifecycle | Founder stage counts, queue, filters, enquiry review |
| [Bonsai client portal](https://www.hellobonsai.com/client-portal) | Project visibility and review | Client-specific projection and ordered milestone acceptance |
| [Dubsado proposals](https://www.dubsado.com/create-proposals) | Consolidated proposal journey | Versioned sample scope and cost review, revision feedback; separate agreement gate |
| [Assembly onboarding](https://assembly.com/client-onboarding-system) | Centralized onboarding and correspondence | Preset, in-memory example messages with client/founder attribution |
| [Productive client portal](https://productive.io/client-portal/) and [client permissions](https://help.productive.io/en/articles/2179592-managing-clients-on-a-project) | Transparent budgets and permission-aware reporting | Reconciled sample allocation, founder-only internal note/audit projection |

No competitor financial, legal, security or product-maturity claims are assumed. The Evans Jep interface uses its own editorial typography and petrol, white and mineral-platinum palette, responsive project cards and accessible native controls. Public knowledge, spiritual material, independent ventures and PECTRAN remain separate.

## Working review features

- Three clearly fictional projects: school information website, community services website and inventory prototype. Founder can filter portfolio stages; the client perspective sees only the selected sample client's projection.
- A deterministic, typed lifecycle with strict command field allowlists, no user-supplied prices, no uncontrolled message input, explicit expected-version checks, role checks and owner checks. The simulated actors are deliberately fixed sample IDs, not authenticated identities. All fixture and state data are visible to anyone inspecting the public preview client bundle; do not treat the UI projection as a real privacy boundary.
- Enquiry → reviewer assessment → draft proposal → explicit sample sharing → client requests a revision or confirms scope → founder opens an illustrative project. A shared proposal's content is preserved; subsequent revisions are distinct. Clients cannot view unpublished drafts. Scope confirmation is non-binding; no signature is captured.
- Ordered milestones: pending → working → review → accepted, or revision → working → review. Only the sample client can accept; only the founder can complete once all milestones have been accepted. Expected evidence captions are fictional, not actual uploaded documents.
- Preset sample correspondence, bounded activity and audit history. No free-form real data, browser storage, automatic messages, notifications or network mutations.
- Example NGN allocation uses integer minor units with exact total reconciliation; no actual rates, tax statements, invoice, payment, finance data or payment request. Sample download is explicit and watermarked in text as demonstration only.
- Role switching, reset, and reload semantics are disclosed. This review is not a real secure client portal, an agreement or financial system.

## Proposed Appwrite commercial system — separate acceptance gate

The existing server-only isolated project selection, same-origin request gateway and verified member session infrastructure are the baseline. The exact regional acceptance project remains the only eligible test backend. Canonical project and unrelated PECTRAN Supabase infrastructure are out of scope. See [Appwrite acceptance](appwrite-acceptance.md). This phase does not create the following tables, keys, APIs or hosted identity features.

| Proposed record | Identity, authority, and minimum invariants |
| --- | --- |
| commercial_enquiries | immutable server-issued ID, verified owner, approved service ID, normalized non-confidential intake, status, version; independent operator review |
| commercial_memberships | project/organization plus verified principal, invitation approval, role and revocation; unique membership; no self-granted authority |
| commercial_projects | immutable project identity, owner and membership link, current milestone, lifecycle, version, authorized proposal reference |
| commercial_proposal_revisions | project ID, immutable revision and currency, minor-unit items, validity and explicit exclusions, separate published status, prior revision, scope acknowledgement; unique project/revision |
| commercial_agreement_refs | verified version and explicit authorized agreement record; separate from scope confirmation, no fabricated signatures |
| commercial_milestones | project + sequence, criteria, authorized review evidence, reviewer and decision; unique project/sequence |
| commercial_messages | server-derived author, project and membership, bounded sanitized content; no third-party notifications by default |
| commercial_artifacts | project, version, upload owner, scan state, protected storage file ID, expiring access; no cross-project URLs |
| commercial_invoice_intents | approved agreement and due milestone, currency/amount, immutable provider reference; separate financial authority, no invoice created by a scope confirmation |
| commercial_audit | append-only minimal actor, resource, command, version, outcome and provider timestamp; redact message contents and credentials |

### Production controls

1. Use server-side identity from a verified session and active membership. Do not accept member ID, owner, founder role or payment status from request JSON. Operator authority is narrow and server-managed, elevated role protected by MFA; client-visible responses explicitly project fields. Only the current isolated acceptance target can be enabled locally with a separate feature gate and key. Reject every unauthenticated/cross-account/revoked/forged request, including guessed IDs, direct row URLs and protected files.
2. Server-only tables with no broad table or row grants; no browser API key. Apply exact type/length/index constraints and read back real permissions. Project membership must be checked per operation, not just on login. Canonical project and credentials must remain unchanged.
3. Enquiry validation reuses the existing EJ-006G draft rules server-side, adds request idempotency, quotas and authenticated ownership. Preserve draft freedom and no automatic commitment. Serialize lifecycle transitions with optimistic version plus a provider transaction that rechecks current state and commits the mutation/audit atomically. Retries must not duplicate proposals, approvals, messages or invoices.
4. Actual proposal validity, scope and tax/fees must come from an approved operator; money is integer minor units and currency immutable per proposal. Agreement/authorized readiness, invoice issuance and payment reconciliation are separate events. A client status toggle must never mark a real invoice paid. Evaluate available Nigerian payment rails and refund/chargeback obligations before choosing provider; provider signature and reconciliation must be tested in sandbox, with no live checkout until approved.
5. Add protected delivery artifact upload/download, content-type validation, size limits, malware scan/quarantine, access recheck, secure expiration and immutable revision; do not expose storage IDs in unauthorized projections. Avoid sending private attachments via correspondence or putting secrets in logs.
6. Integrate commercial records into owner data export, correction, retention and closure before activation. Document what records must be retained, why and for how long. No live PII before written acceptance. Backups and restoration drills, monitoring, audit retention, rate limiting, abuse review and recovery must be reviewed.
7. Hosted activation requires verified provider regional routing/project isolation, secure HTTPS-only httpOnly SameSite session cookies, CSRF/origin checks, independent security review and explicit approval. Existing loopback member review behavior stays unchanged. Production promotion, payment activation and customer onboarding are subsequent gated decisions.

## Acceptance and test evidence

Deterministic unit tests cover owner/role projections, denial of unauthorized and malformed commands, stale versions, shared revision preservation, no bypass of scope or milestone sequencing, sample messaging and minor-unit reconciliation. Browser tests exercise full fictional proposal/revision/delivery journey, downloads, privacy boundaries (no mutations/storage), mobile overflow, noindex, production-independent review conditions and axe. GitHub CI, Vercel preview and live provider acceptance are separate gates. Do not claim live backend acceptance from local or browser fixture success.

Future provider acceptance must create two operator-controlled verified synthetic clients with membership in different projects, test every positive and negative operation against real configured records, regress stale concurrent requests and duplicate retries, confirm no cross-project disclosure, and independently verify role revocation and file denial. Confirm financial webhook behavior only in a provider sandbox. Do not onboard real users, send emails, spend money, modify the canonical project or deploy to production until authorized.

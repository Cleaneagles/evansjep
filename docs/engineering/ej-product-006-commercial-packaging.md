# EJ-PRODUCT-006 — Commercial packaging and quotation path

## Intent

Move from isolated free starters toward a coherent, enquiry-led professional
service journey. Preserve ownership of visitor-generated files, and avoid a
fictional shop, price, client or payment. Evans Jep is the individual
correspondence identity; this does not imply engagement by PECTRAN or another
enterprise.

## Implemented contract

- Launch Blueprint: business and offer preparation plus campaign planning.
- Professional Presence: business, identity, responsive website and campaign.
- Commerce Launch: presence scope plus catalogue and order journey.
- Each lists proposed deliverables, acceptance evidence, exclusions and
  links to the corresponding real free preparation tools. The scopes are
  discussion starting points, not guaranteed deliverables.
- A bounded, schema-versioned local draft records selection, non-confidential
  purpose, context, visitor-supplied budget and timing, and explicit self-reported
  readiness. It can be saved even before completion. Imports reject invalid
  types, unsupported characters, scope IDs, options and oversized files; a
  restored draft requires fresh acknowledgement.
- Preparation validates requirements, creates an actual six-file ZIP (plain
  text enquiry, deliverable/acceptance CSV, roadmap CSV, readiness CSV, project
  JSON, guide) and displays the exact email message before opening an email
  draft addressed to the already registered public mailbox.
- No contact form is required; there is no auto-send, attachment transmission,
  storage, analytics, client login, provider integration or payment. Changing
  a draft invalidates the prior message and archive.

## Release and commercialization gates

No live checkout, published pricing, invoice, service availability, booking or
contract is authorized. A written scope and quotation, delivery capacity,
rights, hosting and ongoing costs, payment/refund/tax requirements and
customer responsibilities must be reviewed before accepting an engagement.
Provider selection and actual commercial hosting eligibility require
separate verification and approval. No projected revenue is represented
as earned income. Private pricing and customer discussions belong outside
the public Git repository.

The practical acquisition path is free tools → package comparison → reviewed
enquiry → founder qualification → written scope and quotation → separately
authorized agreement and settlement → evidenced delivery and handover.

## Acceptance

Unit tests cover package/source linkage, scope distinctions, draft round-trip,
untrusted input rejection, explicit acknowledgement and email encoding,
actual archive records and CSV structure. Browser tests check entry paths,
mobile usability, draft validation, exact email address and body, local
download, restoration and invalidation. Full repository lint, types, build,
browser suite, independent review and production promotion remain their
separate release gates. No new dependencies or production configuration changes.

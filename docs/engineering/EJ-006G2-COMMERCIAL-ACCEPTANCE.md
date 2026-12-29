# EJ-006G.2 — Project Intake & Commercial Workflow Acceptance

Status: review-only engineering acceptance plan. This document does not certify a release.

## Verified implementation baseline

- `/services` lists six scoped professional services.
- `/services/[id]` prepares a structured, client-side project brief with explicit acknowledgement, review, download, copy and optional correspondence.
- `/api/contact` uses existing contact validation and a configured Supabase contact client. It does not create a project, proposal, invoice, booking or payment.
- `/client-workspace` is fictional and preview-gated, with noindex metadata.
- Existing unit and Playwright tests cover professional services. Their passing status must be established at this branch's exact SHA.

## Required acceptance matrix

| Gate | Required evidence |
| --- | --- |
| Input | Reject unknown service/scope, duplicate scope, missing acknowledgement, malformed values, excessive lengths and control characters. |
| User consent | Preparing or downloading a brief never submits it; only explicit Send message can transmit it. |
| Submission | Verify valid email/message, JSON content type, payload size, origin/fetch metadata protections and server-side validation. |
| Privacy | Do not request passwords, payment credentials, sensitive records or confidential project information. Review retention, disclosure and deletion language. |
| Failure | When correspondence backend is unavailable, show a non-successful outcome and retain the local brief. |
| Security | Verify rate limiting/abuse controls, CSRF/origin checks, spam protection and logging redaction against the actual deployment. Existing fetch-metadata checks alone are not sufficient proof. |
| Accessibility | Keyboard-only completion, visible focus, labels, fieldset legends, error summary focus, screen-reader announcements and reduced motion. |
| Responsive | 320px through desktop, no horizontal overflow, usable form fields and action buttons. |
| Workspace | Confirm preview-only exposure and fictional-data labeling; production must return 404. |
| Commercial handoff | Document human triage, qualification, scope approval, quotation, contract and authorization; no implied acceptance. |
| Release | Lint, typecheck, unit, build, e2e, audit, independent review and Vercel preview on exact SHA. |

## Current gaps requiring investigation

1. The generic contact endpoint is not a dedicated project-intake system. Do not imply an enquiry creates a tracked client project.
2. No independently verified rate limit or anti-abuse protection has been established for the contact route.
3. No independently verified human triage SLA, CRM, proposal authorization or contract workflow has been established.
4. Production and review-branch divergence must be reconciled against open PRs before promotion.
5. This document records source inspection, not successful CI, accessibility, penetration testing or deployment acceptance.

## Implementation order

1. Run the existing test suite on this branch and record exact commit/workflow links.
2. Inspect contact validation, origin enforcement, storage permissions and spam controls; remediate only on this review branch.
3. Add regression tests for explicit submission, backend failure, mobile and keyboard journeys.
4. Add a human-reviewed proposal handoff specification without introducing payments or CRM production dependencies.
5. Obtain independent review and separate authorization for merge/deployment.

## Non-negotiable boundaries

No main merge, public deployment, production Appwrite/Supabase mutation, live payment activation or real client data migration under EJ-006G.2 without separate approval.

# EJ-EDITORIAL-010 — Editorial commissioning and publication preflight

Scope: strengthen the boundary between private authoring and the public Git registries. No new publication entries or private manuscripts. No backend, payment, account, or environment changes.

## Content lifecycle

| Stage | Acceptance evidence |
| --- | --- |
| Commission | audience, question, collection, scope, proposed attribution |
| Draft | private revision, no fabricated results or autobiographical assertions |
| Evidence review | claims and citations verified; permissions and disclosures recorded |
| Author review | exact text and attribution accepted by the author |
| Independent review | factual, accessibility, doctrinal where applicable, and disclosure review |
| Release | explicit approval of exact revision, date and rights; approved-only registry input |
| Maintenance | stable slug, corrections and reviewed revisions; withdrawal plan |

The public register preflight calls the existing Zod-backed projections at a single UTC instant and rejects hidden records or unapproved/retired editions. It runs before the standard npm build; the isolated synthetic harness remains separate. Unit tests cover empty and eligible sources, hidden records, future dates, malformed records and edition status. No new dependencies.

Limits: the check cannot establish truth, ownership, rights, whether a human actually reviewed a manuscript, or prevent disclosure of a commit already pushed. It is not a substitute for pre-push review. Assets in public paths also require manual disclosure review. The private editorial workspace remains acceptance-only pending live security acceptance.

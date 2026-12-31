# EJ-LAUNCH-010 — Identity source hygiene

Baseline: `c6888d7fa7b6b723a7c5ce9efb0e99485444663b`.

A read-only inventory of 390 text and SVG blobs at the baseline checked the
obsolete configuration name/export, legacy links and the private login
reference. Only the obsolete module and a historical cleanup note matched.
No executable consumers were found. Binary media and Git history were not
scanned as part of that source-reference inventory.

Remove the unused `lib/site-config.ts` module. It duplicated identity metadata
and included unsuitable contact and profile references. Its deletion does not
erase prior Git history, existing clones, old review branches or deployments.
Do not expose the private address in new source, review notes or test fixtures.

Identity authorities remain:
- `lib/identity.ts`: approved founder identity and current canonical-origin policy.
- `lib/public-profiles.ts`: the four approved, observed public profile destinations
  and shared Person sameAs projection.
- `lib/public-contact.ts`: public correspondence via the approved business
  mailbox only.

The existing exact-value contact and profile tests continue to protect those
registries; an additional test prevents restoration of the retired module.
Mark the historic cleanup note as superseded rather than using it as an
assertion of present readiness. This review changes no visible routes or
release flags and does not expand identity, canonical origin, provider access,
payment, member capabilities, or institutional scope.

## Release boundary

Draft review only. Branch-specific automatic deployment is disabled.
Independent review and founder release approval remain mandatory; the
PR #41 production promotion gate and separate origin/intake work remain
unchanged. Reconcile the exact diff with any intervening main changes before
release. No DNS, mailbox, hosting configuration, account, data or live
deployment changes are part of this candidate.

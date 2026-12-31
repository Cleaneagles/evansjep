# EJ-LAUNCH-002 — Public digital identity integration

## Scope and evidence

Owner supplied GitHub, YouTube, TikTok and Reddit profile destinations and requested the
integration stage after observing the identity register. On 30 December 2026 the
GitHub profile displayed Evans Jep and referenced the official domain; the
YouTube channel and TikTok profile displayed the matching public identity. The
Reddit profile resolved to the canonical user URL with matching handle; the
owner explicitly confirmed its public professional use. These
are public-link observations, not platform verification badges.

The four destinations are proposed for the review branch only. The repository's
public profile register is intentionally limited to these destinations. Pending
profiles, private contact details and credentials remain outside public Git and
metadata. The sameAs array and all social links are derived from this one
register. Use plain HTTPS anchors; no account linking, external scripts, remote
icons, SDKs, tracking parameters, payments or provider resources.

## Placement

- Homepage-only footer: a compact Connect group that preserves the existing
  directory, and avoids adding social links to primary navigation.
- Founder biography: the same group within Media & press; the separate
  page-specific ending remains unchanged.
- Person JSON-LD on the homepage: sameAs only for the reviewed profile links.
  Canonical origin resolution is unchanged, and the separate official-domain
  reconciliation must retain its own acceptance and release process.
- Contact availability and source-level denial are unchanged.

## Pending owner decisions

X and Substack
require an owner-side destination check. Facebook requires a stable page/profile
URL rather than a post share; Discord requires an appropriate community target.
WhatsApp and a custom-domain mailbox require explicit public-contact approval and
successful verification before inclusion. Do not record pending contact details
or unpublished bios in public Git.

## Acceptance

Run Node unit tests, lint, type checks, the production build, Playwright checks
(including 320px fit, focus and scoped axe checks), publishing checks and normal
repository CI. Confirm that public profiles are present only on the two
reviewed surfaces and that structured data uses exactly the same destinations.
Inspect exact-candidate preview desktop/mobile, confirm independent review and
founder approval, and preserve the current production deployment until a separate
release is authorized. No live account access, profile edit, mailbox provisioning,
DNS change or message is required for this candidate.

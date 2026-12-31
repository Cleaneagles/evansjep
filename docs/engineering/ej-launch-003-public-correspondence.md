# EJ-LAUNCH-003 — Direct professional correspondence

The founder selected the business mailbox for public enquiries. Lark domain
activation and the provisioned mailbox were observed through the founder's
admin-console screenshots. The founder reported completion of the mail test
steps; independent delivery and authentication evidence is still outstanding.

This review candidate builds on EJ-LAUNCH-002, retaining the four reviewed
public profiles and homepage-only directory. Add a typed public
correspondence register and a bare mailto link on /contact, with accurate
availability, privacy and project-enquiry guidance. No browser-submitted
message, website form activation, provider credentials, OAuth connection,
account changes, payment, DNS change, or new backend access is involved.

The email link deliberately contains no draft, subject, tracking or personal
data. Visitors can copy or download service briefs, review them, and send
them themselves. Contact API and its deny-by-default policy remain unchanged.
Institutional PECTRAN remains separate. The Lark connector, DKIM and DMARC
remain deferred; email address publication is not an authentication or
deliverability certification.

## Acceptance and release

Run the complete engineering workflow and inspect the protected exact-candidate
preview: visible email address and bare mailto link, form unavailable when
CONTACT_ENABLED=false, mobile fit and focus, no contact destination on
PECTRAN, no leaked login information, accurate service handoff, homepage-only
directory, and unchanged four public profiles. Require independent review and
explicit founder approval before production release. The founder should confirm
successful delivery and reply before launch. Other profile candidates and
website-domain SEO reconciliation remain outside this review.

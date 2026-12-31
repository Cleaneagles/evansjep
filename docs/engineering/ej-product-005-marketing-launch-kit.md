# EJ-PRODUCT-005 — Digital Marketing & Content Launch Kit

## Product contract

A free, device-local campaign planner for an actual audience, offer, goal,
measurement rule and reviewed HTTPS destination. A selected cadence, local
time and channels generate up to fourteen dated slots; each is independently
editable with a headline, main content, call to action, channel and
self-reported draft/ready/published status. No copy, date, budget, result or
published claim is invented. The initial generator controls are selectable
starting values; nothing is scheduled until the visitor generates/edits slots.

Manual assembly combines the user-provided copy and channel-specific link.
Tracking links preserve other destination query parameters and fragments
while replacing utm_source, utm_medium, utm_campaign and utm_content. Only
credential-free HTTPS URLs are accepted; the user reviews destination and
parameters. No link is opened or sent. UTM tags alone are not measurement.

A complete export requires the working campaign brief, valid dated slots and
at least one complete post; other scheduled draft slots may remain unwritten
and are explicitly marked incomplete. Ready/published states require complete
copy but reflect the visitor's report, not a publishing action. Content lengths
are approximate code-point counts rather than platform-specific compliance.

## Budget and measurement

Declared reporting channels may be added or removed independently of the
schedule. Use a single currency and comparable measurement period. Planned
budget and actual spend/revenue use integer minor units; impressions, tracked
clicks and click-attributed conversions are whole counts. Unrecorded inputs
stay blank, not zero. The starter uses comparable click-attributed datasets
and requires conversions <= clicks <= impressions where values are available.

Ratios: CTR, CPC, CPA, CPM, click conversion rate, ROAS and remaining budget.
Undefined or zero denominators yield unavailable ratios; a total exists only
when every declared reporting channel has supplied that particular input.
Aggregate attribution may double count people or attributed sales. ROAS is
attributed revenue per ad spend, not profit, causality or a forecast.

## Downloadable files

The ten-file ZIP includes campaign-dashboard.html, campaign-brief.txt,
content-calendar.csv, content-calendar.ics, captions.txt, tracking-links.csv,
budget-performance.csv, measurement-guide.txt, project.json and README.md.
CSV snapshots quote and apostrophe-prefix user text to inhibit formula
interpretation. The ICS uses UTF-8-safe line folding, escaped content, unique
identifiers for the planned slots, actual UTC generation timestamps, floating
local DTSTART and 30-minute planning blocks. There are no alarms, attendees
or scheduling integration. Import only into a controlled calendar and confirm
its timezone; reimport can duplicate events depending on the importer.

The offline dashboard has no active script or external resources. Project
imports validate kind, version, known fields, size and bounded values before
replacing a draft. Incomplete drafts save separately. Native download links
belong to the exact immutable draft and invalidate on changes. Campaign data
remains in page memory and local files; keep campaign packages private unless
reviewed and approved for distribution.

## Acceptance and release

Unit tests cover date/calendar boundaries, link safety/encoding, manual
metrics, missing values and zero denominators, hostile inputs, ICS escaping
and folding, actual ZIP content and project restoration. Browser checks
exercise the mobile workflow, content slots, live metrics, native downloads,
offline dashboard, incomplete drafts and invalid imports. Public navigation,
sitemap, search, privacy and canonical sharing are updated.

No ads, account connections, automatic publishing, analytics instrumentation,
sending, live contact or payment service, new dependency or production
promotion is introduced. The review branch is disabled in Vercel deployment
configuration. Founder and independent review plus full CI precede release.

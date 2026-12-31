# EJ-PRODUCT-002 — Business Launch Kit

## Product scope

The original /products catalogue contains two usable, free starter products:
Website Launch Kit (/templates) and Business Launch Kit
(/products/business-launch-kit). The second is a working, browser-local
business-planning application, not an illustrative proposal, financial
forecast, accounting statement or client engagement.

A visitor defines the name, audience, problem, offer, alternatives, evidence,
assumptions, channel, experiment and decision rule; enters their own prices,
variable and fixed costs, startup costs, cash and sales volumes; switches
between three calculated scenarios; marks their own preparation tasks; and
saves/reopens a JSON project. Export requires the required plan and valid
financial assumptions but does not require claiming every checklist task done.
Incomplete projects may be saved as JSON at any time.

The standard root-only ZIP has seven files: business-plan.txt,
financial-assumptions.csv, scenario-summary.csv, cash-flow.csv,
launch-checklist.csv, project.json and README.md. CSVs contain static numeric
values and fixed labels, not executable formulas or user text; user-entered
text remains in TXT and JSON. The shared ZIP writer has bounded fixed safe root
paths, CRC32, deterministic stored entries and no third-party dependency.

## Arithmetic contract

All monetary inputs are interpreted in integer minor units (two decimal
places). The currency selector (NGN by default, USD/GBP/EUR alternatives)
changes denomination only, with no exchange rates. Inputs have declared
bounds, selling price must be positive, other amounts nonnegative, and monthly
volumes are integers with low <= base <= high. Maximum amount is 100 million
currency units and maximum monthly volume 10,000 units; 12-month products are
within safe integer limits.

- Revenue = units × selling price.
- Variable expense = units × variable cost.
- Monthly operating result = revenue − variable expense − fixed costs.
- Contribution = price − variable cost. Break-even volume is ceiling(fixed
  cost / positive contribution). If contribution <= 0, no positive-volume
  break-even is reported.
- Initial cash = available cash − one-time startup cost; each subsequent month
  adds operating result. Startup month 0 is explicit in the CSV.
- Minimum modeled starting cash = startup cost + max(0, −12 × monthly result).
- Modeled additional cash gap = max(0, minimum starting cash − available cash).
  First negative cash is recorded as startup or month 1–12, not a borrowing
  recommendation.

Assumes immediate cash collection/payment, unchanged price, volume and cost for
12 months, one offer and no external financing. Taxes, credit/working capital
timing, seasonal variation, withdrawals, asset replacement and other excluded
items require separate treatment. It does not assess legal or tax compliance,
give investment advice, register a business, accept payments or guarantee
demand, cash adequacy, or profitability. No default fictional values.

## Acceptance and release

- Unit tests verify exact arithmetic, negative contribution, cash shortfall,
  zero volume, bounds/ordering, safe integer precision and valid/invalid
  imports; JSON round-trip, CSV row count, numeric values, checklist state and
  archive paths are tested. Real ZIPs extract with a standard ZIP reader.
- Browser tests exercise both catalogue destinations, calculator, validation,
  export, restore, invalid import, and narrow-screen layout. Production-mode
  route/metadata/sitemap and exact registered public sharing checks cover both
  new routes.
- Product 001 regression: address the preceding CI's specific Biome control
  character validation, semantic group, unused import and CSS selector
  ordering failures without weakening validation or disabling rules. Shared
  archive extraction retains the existing four-file website package.
- All final CI checks apply to the exact candidate and independent review
  precedes promotion. Existing draft PR #39 is the consolidation branch; no
  new branch, PR or production change. No DNS, hosting, provider, payment,
  account, contact submission or deployment configuration change. The free
  starter and public redistribution/usage licensing still require founder
  confirmation before publication.

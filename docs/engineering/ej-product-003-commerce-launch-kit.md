# EJ-PRODUCT-003 — Digital Commerce Launch Kit

## Contract

A free starter that lets an independent seller enter their own details, add one to eight distinct SKUs, choose one presentation theme and one currency (NGN, USD, GBP or EUR; no conversion), optionally attach small public-use raster images and export a functioning standalone storefront. No fictional inventory, prices or sales are prefilled. Currency calculations use integer minor units.

- Stock is a seller-entered snapshot, 0–10,000 units per SKU. The local basket cannot exceed that snapshot; a non-empty basket gets one delivery estimate.
- The public HTML contains names, descriptions, images, SKU, prices, available quantities and approved public contact information, but not private unit costs. It does not transmit any information, accept payments, submit orders or reserve stock.
- The order request downloads as plain text; customers may choose to send it independently. The seller must confirm price, stock, taxes, terms, delivery and payment separately. Cart state resets on reload.
- Private financial calculations include inventory cost, total potential sales if every unit sells, gross contribution and per-unit gross margin. They exclude fixed costs, tax, returns, delivery and payment charges. There is no demand forecast or net profit claim.
- Users can save unfinished projects. Import validates schema, field sizes, supported image formats, dimensions and file limits before replacing a draft. Files remain local to the device. Images can retain C2PA/EXIF or other original metadata; use only images suitable for public display.
- The preview runs the same fixed program in an opaque-origin iframe with scripts only; the export uses a hash-restricted inline script, escaped user text, data-only image sources and no network connectivity. Preview downloads and mail links are disabled.

## Export

Prepare the ZIP, then use its native download link. Edits and imports invalidate the prepared download so it cannot represent stale stock or prices. The ZIP contains six real files: index.html (publish only this file), project.json (private reusable project), inventory.csv (private unit costs, price and margin), order-handling.txt, launch-checklist.txt and README.md. CSV user text is safely quoted and apostrophe-prefixed. The storefront works offline, with no server or new dependency.

## Acceptance

- Unit tests check blank, incomplete, malformed and duplicate-SKU data, fixed-point totals, private/public separation, HTML escaping, script integrity and generated archive structure. Runtime tests exercise the actual fixed cart script against a minimal DOM harness.
- Browser tests check mobile catalogue, live basket, quantity caps, clearing, actual ZIP generation, project restoration, offline export and order-request download.
- Public route verification covers canonical URLs, sitemap and registered sharing.
- No production promotion, hosted data provisioning, external transmission, payments, or commercial license/redistribution terms are authorized by this change. Founder review and full CI precede release. The candidate review branch is excluded from automatic Vercel builds in vercel.json.

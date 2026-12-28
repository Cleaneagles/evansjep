# Editorial publishing

The public register is `content/publications.json`. Keep unpublished material in a private editorial workspace. Approval covers authorship, attribution, consent, accuracy, rights and disclosure. An approval field helps the build filter records and has no effect on GitHub visibility.

1. Obtain founder approval and review the potential exposure of the body, references and assets.
2. Follow the shape in `lib/publication-schema.ts`. Use the fixtures only as structural examples.
3. Enter the approved date and a stable slug. Use stable section IDs for heading links.
4. Provide only public references and use related records already marked approved.
5. Run the build and browser checks. Review the static pages, metadata, sitemap and feed before requesting release.

Markdown supports GFM lists, tables, code blocks and links. Rendering drops raw HTML and embedded images. Render reviewed diagrams or equations as accessible assets only after the platform adopts the relevant content format. Site search filters titles, descriptions and topics inside a collection. At the current content volume, full-text indexing and an editorial CMS are deferred.

| Route | Result | Reason |
| --- | --- | --- |
| `/about-founder` | Permanent redirect to `/about` | Approved Builder biography supersedes legacy institutional claims; original source retained in Git history |
| `/now` | Permanent redirect to `/focus` | Current areas of inquiry and development |
| `/media` | Biography and editorial enquiries | Reuses the approved Builder identity; correspondence follows the current Contact availability |
| `/ventures` | Stable enterprise archive | Explicit noindex empty state until approved independent enterprise records exist; no legacy ownership or role claims |
| `/ecosystem` | Permanent redirect to `/enterprise` | Approved-only enterprise destination supersedes unsupported portfolio assertions |
| `/execution` | Permanent redirect to `/focus` | Distinguishes areas of development from unverified operational status |
| `/philosophy` | Permanent redirect to `/principles` | Principles incorporates the three source principles |
| `/writing` | Permanent redirect to `/thinking` | Current approved-only writing and knowledge destination |
| `/god-architect` | Permanent redirect to `/divine-architecture` | Current governed Scripture framework; legacy interpretations remain in history for review, not publication |
| `/contact` | Same URL, form requires availability gate | Founder approval and operational verification precede enablement |

About and the homepage use the positioning supplied in the mandate. The approved-only register is intentionally empty pending ratification of founder-attributed material. Biography, public relationships, photography and correspondence require founder decisions.

## Books and digital editions

The separate books register lives in `content/books.json`. It is empty until actual works have explicit editorial approval. The validated schema accepts approved publication timestamps, real author and optional approved biography/cover, topics, table of contents, sample paragraphs, related published works and approved PDF/EPUB editions. Do not put an unpublished manuscript or a draft private file in Git. Only intentionally free, approved assets may live under `public/free-books/`; covers under `public/covers/` must be authorized. Protected editions must remain in Appwrite with server-controlled entitlements, not public paths. No price, checkout, subscriptions or payment processing is exposed. Complimentary grants are acceptance-only and require verified administrative authority.

The two synthetic fixtures in `tests/fixtures` exist only to validate rendering and free download behavior in a temporary build. They are not Evans Jep publications.

## Isolated editorial operations

EJ-PLATFORM-002 introduces a private, acceptance-only unified Markdown workflow with structured metadata, author attribution, revision history, independent administrator approval and a published-only reading surface. The Git publication and book registers remain authoritative for the existing indexed production routes; no private manuscript is committed. See the [operations and infrastructure contract](../engineering/platform-002.md) for the proposed schema, approval and release limitations. No unapproved founder content is published by this package.

EJ-PLATFORM-003 adds an isolated reading projection on Insights, Books, Engineering Library, The Divine Architecture and the My Word archive. These cards and their dedicated reading details display only latest published, approved, time-eligible records; not included in public Git registries, sitemap, feeds or protected downloads. The shared preview/reader supports bounded fenced `ej-flow` and `ej-equation` formats; see [format details and release gates](../engineering/platform-003.md).


## EJ-EDITORIAL-009 — Public knowledge index

Discover and the Living Knowledge Archive share a server-rendered, metadata-only search index. Discover includes existing instructional lessons, inquiries, Scripture references and platform links; the archive includes only approved, eligible writings and books. No private acceptance editorial projection is imported. Search accepts title, author, topic and description, ranks title matches, normalizes accents, supports shareable source/sort filters and paginates 12 results. A publication filter includes approved research publications; research also includes instructional inquiries, distinguished by explicit type labels.

Public publication dates are interpreted in UTC. Approval, first publication and revision dates must all be on or before the projection date. A future revision is withheld entirely until eligible because the Git record contains only one body. Related records are stripped from the projection until eligible. The static build must be rebuilt after a future eligibility boundary; there is no scheduler. These rules do not make committed data confidential: keep unpublished material and scheduled private content outside Git entirely.

The public registers remain empty until genuine founder-approved records exist. The isolated fixture verifies approved books and writing in the unified archive and omission of drafts. No authoring backend, Appwrite configuration, member services, payments or protected edition permissions changed.

## EJ-EDITORIAL-010 — Editorial commissioning and public disclosure

Commissioning is not approval. Use a private workspace for drafts, author correspondence, evidence notes, research in progress, book samples, commercial decisions and version history. A record may move from concept to draft, evidence review, author review, independent review, explicit release approval and publication. Revisions repeat the review and approval steps. Withdrawal removes public catalogue entries and navigation but cannot recall copies already distributed or erase Git history.

Before entering a record into the public register, record the exact approved manuscript revision, real author and contributor attribution, source and quotation review, image or edition rights, accessibility review, conflicts and corrections contact. Research must distinguish hypotheses, proposed methods, performed experiments and supported results. Work and venture entries require verified contribution, maturity and relationship; no implied ownership or launched status. A book listing should correspond to a real approved manuscript, not a placeholder or promise of commerce.

The real public source preflight (`npm run verify:public-registers`, included in `npm run build`) rejects any record excluded by the date/status projections and any unapproved or retired book edition. It reports counts or a generic failure; no private values appear in its own failure log. Synthetic fixture builds deliberately invoke Next directly to exercise draft suppression and never copy draft fixtures into the real registers. This check is a safety net, not proof of author approval or a privacy boundary: Git commits disclose their contents even if a build fails. Conduct disclosure review locally **before pushing**, and keep drafts entirely out of the public repository.

Editorial directions: first principles and systems, responsible applied intelligence, enterprise and stewardship, transparent engineering practice, research questions with reproducible methods, and carefully reviewed faith-related material. Manuscripts, personal claims and theological interpretations require separate founder approval. Only existing approved content and technical editorial infrastructure are included in this release.

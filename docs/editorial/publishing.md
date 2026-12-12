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
| `/about-founder` | Historical page, excluded from navigation and indexing | Review legacy biography, institutional claims and photography before consolidating into `/about` |
| `/ecosystem` | Historical page, excluded from navigation and indexing | `/ventures` becomes available with approved, verified records |
| `/execution` | Historical page, excluded from navigation and indexing | `/work` requires attributable contributions and evidence |
| `/philosophy` | Permanent redirect to `/principles` | Principles incorporates the three source principles |
| `/writing` | Historical page, excluded from navigation and indexing | `/thinking` currently uses a topic index, with legacy map preserved for editorial review |
| `/god-architect` | Historical page retained, excluded from discovery | Pending founder review |
| `/contact` | Same URL, form requires availability gate | Founder approval and operational verification precede enablement |

About and the homepage use the positioning supplied in the mandate. The approved-only register is intentionally empty pending ratification of founder-attributed material. Biography, public relationships, photography and correspondence require founder decisions.

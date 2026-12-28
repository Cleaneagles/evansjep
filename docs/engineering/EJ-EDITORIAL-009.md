# EJ-EDITORIAL-009 — Public editorial and knowledge infrastructure

- Establish one server-only public metadata projection for Discover and the Living Knowledge Archive. Search is deterministic, bounded, URL-addressable and excludes private authoring state, body text and edition file identifiers.
- Archive approved writings and books together; label instructional resources separately and keep honest empty states.
- Enforce date eligibility for publication and approval/revision as of UTC, retain the existing schema and validate related records.
- Preserve existing page/detail/feed routes, accessibility, local bookmarking, established design, production service toggles, and empty public registers.
- No new dependencies. Verify unit tests, synthetic publishing fixture, responsive discovery and full CI, then smoke-check the exact production candidate and canonical alias.

Limits: this is public metadata discovery, not a full-text manuscript index or live CMS. Actual editorial material needs founder approval and independent review; private workspace activation remains restricted pending security acceptance. Future eligibility during a live deployment requires a new static build.

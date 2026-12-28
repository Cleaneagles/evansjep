# EJ-LEARNING-011 — Engineering Library expansion

Baseline: main c007a842. Retain the 14 existing instructional lesson routes and their IDs. Expand to 20 lessons and three prerequisite-complete journeys. New content is original conceptual teaching with synthetic examples, not founder-attributed writing, empirical research or verified project history.

- New lessons: explicit API contracts, lifecycle/data invariants, testing invariants, service objectives, controlled release and evidence retrieval.
- Each has a worked example, exercise, review criteria, further reading, prerequisites, suggested time and assessment. Three new client-only simulations demonstrate error budgets, retrieval precision/recall and release state transitions. No arbitrary code execution or external service calls.
- Journey order is topological prerequisite closure. Existing device-local completion key is retained, with completion shared by lesson ID across tracks. Marks are self-reported, not certification. No cloud persistence.
- Search and static lesson discovery include all lessons. Sitemap includes journeys. No new dependency, no Appwrite, account, payment or publication-register changes.
- Unit tests verify route and curriculum counts, prerequisites, examples and model edge states. Browser tests exercise filtering, three simulations and local progress across tracks. Standard CI, publishing acceptance and exact candidate route smoke checks precede public release.

Limits: synthetic demonstrations simplify real systems, and do not prove operational or security properties. Local marks can be cleared and are not synchronized or verified. Independent instructional review and physical-device verification remain separate.

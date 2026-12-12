# Operations and controlled release

The canonical source repository is `evansjep/evansjep`. At the baseline, main was `e66d8616fae4cb448515b240071b1180ca535158`. The Vercel project now links to that repository. Existing production predates the current source linkage. Use the actual production deployment record when reviewing changes or preparing recovery.

The branch-specific Vercel configuration disables automatic Git deployment for `foundation/evans-jep-identity`. The deployed project reports Vercel Authentication enabled for all except custom domains. Non-production builds add noindex headers and block crawlers in robots.txt. GitHub remains a public disclosure surface.

## Contact

The existing Supabase insert path remains opt-in via `CONTACT_ENABLED`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Vercel previews cannot enable it. The contact endpoint limits and validates the request before calling the provider. The API distinguishes invalid input and service unavailability. Provider details and message bodies are excluded from error responses and application logs.

The checked-in SQL enables row-level security. An insert policy and active database permissions were not verified. Before enabling contact, use an approved environment to verify insert-only access, absence of public reads, retention, human monitoring and a persistent abuse control. Confirm the correspondence destination and privacy disclosure with the founder. No live email or contact submission is part of this foundation review.

## Recovery

Capture the current production deployment and source before release. Verify production branch tracking and authorization, then record the exact approved commit. Keep the prior READY deployment available as a rollback candidate. If a separately authorized release fails, roll back in Vercel to the recorded candidate and verify domains and route health. Investigate build failures in Actions and Vercel logs. Avoid sharing logs that contain personal information.

Vercel lists the existing site URL, application name and Supabase project ID, URL and anonymous key variable names in production and preview. The implemented contact adapter uses the URL and anonymous key. The contact enable switch was absent during inspection. The verified domain is `evansjep.vercel.app`, which supplies canonical URLs. Project-level build overrides and production branch tracking were unavailable in the project response. Domain adoption, production changes, observability integrations and retention decisions are separate approvals.

# Member data boundaries

The dedicated Evans Jep Appwrite project and resource identities are verified (see [foundation](appwrite-foundation.md) and [integration](appwrite-integration.md)). Never access or modify PECTRAN databases or credentials for this project. The Supabase contact integration remains separate.

## Access model
- Public: approved publications, educational resources, moderated public discussions; public editorial content remains Git-based.
- Member-owned: private profile settings; future bookmarks and learning progress require owner-bound permissions and isolation tests.
- Purchase entitlements: server-verified payment records; never writable by members.
- Moderation, editing and administration: separately authorized roles; never derived from editable user metadata. No role assignment mechanism is active.
- Partnership inquiries: restricted correspondence, not public forum content.
- Spiritual journals, prayers and personal reflections: device-local until independently secured persistence, privacy, retention and explicit approval.

Current tables have no table-level grants and row security enabled. The local profile implementation derives the row ID and owner from the verified authenticated identity and restricts read to the verified owner; writes are exclusively server mediated. Publication and entitlement records have no member-write paths. Downloads are checked server-side against fresh entitlement and publication records, then served from the private bucket.

Before activation verify project ownership, authentication configuration, session validation, explicit grants, row-level security, cross-account denial tests, storage policies, deletion/export procedures, rate limits and moderation. Local policy/unit tests alone do not prove live provider access isolation.

No production migration, deployment, payment activation, or new project is authorized by this document.

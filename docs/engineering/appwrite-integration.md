# Appwrite integration — EJ-APPWRITE-001

Status: provider documentation verified; account connection pending. No SDK installed, project provisioned or production configuration changed.

Official hosted MCP: https://mcp.appwrite.io/
Authentication: OAuth. Prefer the official Appwrite plugin or Codex MCP configuration, not both.
References: https://appwrite.io/docs/tooling/ai/mcp-servers and https://appwrite.io/docs/tooling/ai/agents/codex

Founder must authorize the connection and confirm the dedicated Evans Jep project, region and free-plan eligibility. Do not use PECTRAN projects. Preserve existing Supabase contact integration until separately reviewed.

Proposed application configuration: NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID; server-only APPWRITE_API_KEY if required by the reviewed SDK architecture. Never commit values. MCP OAuth does not require an application API key.

Keep member features disabled until session verification, owner isolation, permissions, abuse controls and cross-account denial tests pass. Use user-scoped sessions for personal data. Privileged server clients must enforce authorization independently. Public editorial content is approved-only; purchases and entitlements are server-controlled; forum content requires moderation; journals remain device-local pending privacy approval. Private book files require verified entitlements. Do not expose private storage via public bucket permissions.

Proposed domains: member profiles, bookmarks, progress, publications and editions, orders and entitlements, discussion threads and replies, reports and moderation, collaboration inquiries, biblical knowledge. Introduce incrementally with reviewed indexes, permissions and retention rules. Keep payment activation and production release separate.

Next: verify OAuth project access read-only, inspect plan and resources, review current SDK documentation, pin compatible dependencies with lockfile, test in isolated development, then seek approval for production configuration.

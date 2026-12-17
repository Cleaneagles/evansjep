import { z } from "zod";
import { type Actor, WorkspaceError } from "./workspace.ts";
import { librarySnapshot, type LibrarySnapshot } from "./member-library.ts";
import { validId } from "./appwrite/policy.ts";

const id = z.string().refine(validId);
const date = z.iso.datetime();
const body = z.string().max(2400);
const owner = id;
export const exportConsent = z
  .object({ action: z.literal("export"), consent: z.literal(true) })
  .strict();
export const exportIdentity = z
  .object({
    owner,
    name: z.string().max(120),
    email: z.email().max(254),
    verified: z.literal(true),
  })
  .strict();
export const exportProfile = z
  .object({
    owner,
    displayName: z.string().max(120),
    bio: z.string().max(1000),
  })
  .strict();
export const exportForum = z
  .object({
    id,
    owner,
    kind: z.enum(["thread", "reply", "report"]),
    topic: z.string().max(120),
    title: z.string().max(160),
    body,
    status: z.enum(["pending", "published", "rejected", "hidden", "resolved"]),
  })
  .strict();
export const exportInquiry = z
  .object({
    id,
    owner,
    pathway: z.string().max(120),
    title: z.string().max(160),
    body,
    status: z.enum(["submitted", "reviewing", "discussion-requested", "accepted", "declined", "closed"]),
  })
  .strict();
export const exportMessage = z
  .object({
    id,
    owner,
    inquiryId: id,
    direction: z.enum(["member", "reviewer"]),
    body,
    at: date,
  })
  .strict();
export const exportGrant = z
  .object({
    id,
    owner,
    publicationId: id,
    status: z.string().min(1).max(40),
    createdAt: date,
    updatedAt: date,
  })
  .strict();
export type MemberExportSources = {
  identity: z.infer<typeof exportIdentity>;
  profile: z.infer<typeof exportProfile> | null;
  library: LibrarySnapshot & { unavailableCount: number };
  forum: z.infer<typeof exportForum>[];
  inquiries: z.infer<typeof exportInquiry>[];
  messages: z.infer<typeof exportMessage>[];
  grants: z.infer<typeof exportGrant>[];
};
export const exportExclusions = [
  "Device-local bookmarks and spiritual reflections",
  "Unavailable resource titles, private manuscripts and protected publication files",
  "Session credentials, recovery tokens, authentication secrets and operator-only audit records",
  "Other members' content and provider-side logs, backups and external correspondence",
] as const;

// Fail closed on *any* mismatched owner, even if the provider query was expected to filter.
// Do not return provider rows wholesale: project every exported field explicitly.
export function buildMemberExport(actor: Actor, sources: MemberExportSources, now = new Date()) {
  if (!actor.verified || !validId(actor.id))
    throw new WorkspaceError(403, "Verified membership required.");
  const account = exportIdentity.parse(sources.identity);
  const profile = sources.profile && exportProfile.parse(sources.profile);
  const forum = z.array(exportForum).max(1000).parse(sources.forum);
  const inquiries = z.array(exportInquiry).max(1000).parse(sources.inquiries);
  const messages = z.array(exportMessage).max(1000).parse(sources.messages);
  const grants = z.array(exportGrant).max(1000).parse(sources.grants);
  const library = librarySnapshot
    .extend({ unavailableCount: z.number().int().min(0).max(250) })
    .parse(sources.library);
  if (
    [
      account,
      ...(profile ? [profile] : []),
      library,
      ...forum,
      ...inquiries,
      ...messages,
      ...grants,
    ].some((row) => row.owner !== actor.id)
  )
    throw new WorkspaceError(503, "Account data integrity failure.");
  const inquiryIds = new Set(inquiries.map((x) => x.id));
  if (messages.some((m) => !inquiryIds.has(m.inquiryId)))
    throw new WorkspaceError(503, "Account data integrity failure.");
  const result = {
    schemaVersion: 1,
    generatedAt: now.toISOString(),
    scope:
      "Evans Jep acceptance application account data; not a complete provider or regulatory export.",
    account: { id: account.owner, name: account.name, email: account.email, emailVerified: true },
    profile: profile && { displayName: profile.displayName, bio: profile.bio },
    library: {
      resources: library.items.map(({ id, title, href, kind, progress, savedAt, updatedAt }) => ({
        id,
        title,
        href,
        kind,
        progress,
        savedAt,
        updatedAt,
      })),
      preferences: library.preferences,
      closureRequestedAt: library.closureRequestedAt,
      unavailableCount: library.unavailableCount,
    },
    community: forum.map(({ id, kind, topic, title, body, status }) => ({
      id,
      kind,
      topic,
      title,
      body,
      status,
    })),
    inquiries: inquiries.map(({ id, pathway, title, body, status }) => ({
      id,
      pathway,
      title,
      body,
      status,
    })),
    correspondence: messages.map(({ id, inquiryId, direction, body, at }) => ({
      id,
      inquiryId,
      direction,
      body,
      at,
    })),
    publicationAccess: grants.map(({ id, publicationId, status, createdAt, updatedAt }) => ({
      id,
      publicationId,
      status,
      createdAt,
      updatedAt,
    })),
    excluded: exportExclusions,
  };
  if (new TextEncoder().encode(JSON.stringify(result)).byteLength > 4 * 1024 * 1024)
    throw new WorkspaceError(503, "Account export exceeds isolated review capacity.");
  return result;
}

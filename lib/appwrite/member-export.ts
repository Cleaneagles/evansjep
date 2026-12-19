import "server-only";
import type { TablesDB } from "node-appwrite";
import { APPWRITE } from "./config";
import { dataClient, profileClient, workspaceClient, Query } from "./server";
import { appwriteLibrary } from "./library-store";
import { resourceResolver } from "./library-resources";
import { ownedLibrary, visibleLibrary } from "../member-library";
import { buildMemberExport, type MemberExportSources } from "../member-data-export";
import { WorkspaceError, type Actor } from "../workspace";

type Identity = MemberExportSources["identity"];
const databaseId = APPWRITE.databaseId;
function is404(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e && e.code === 404;
}
async function completeRows(sdk: TablesDB, tableId: string, query: string, columns: string[]) {
  const rows = [];
  let cursor: string | undefined;
  for (let page = 0; page < 10; page++) {
    const result = await sdk.listRows({
      databaseId,
      tableId,
      ttl: 0,
      queries: [
        query,
        Query.select(columns),
        Query.orderAsc("$id"),
        Query.limit(100),
        ...(cursor ? [Query.cursorAfter(cursor)] : []),
      ],
    });
    rows.push(...result.rows);
    if (result.rows.length < 100) return rows;
    const next = result.rows.at(-1)?.$id;
    if (!next || next === cursor) break;
    cursor = next;
  }
  throw new WorkspaceError(503, "Account export exceeds isolated review capacity.");
}
export async function appwriteMemberExport(actor: Actor, identity: Identity) {
  const workspace = workspaceClient();
  const profile = await profileClient()
    .getRow({
      databaseId,
      tableId: APPWRITE.tables.memberProfiles,
      rowId: actor.id,
    })
    .catch((e: unknown) => {
      if (is404(e)) return null;
      throw e;
    });
  if (profile && (profile.$id !== actor.id || profile.user_id !== actor.id))
    throw new WorkspaceError(503, "Profile integrity failure.");
  const mine = Query.equal("owner", actor.id);
  const [library, forum, inquiries, messages, grants] = await Promise.all([
    ownedLibrary(appwriteLibrary(), actor).then((r) => visibleLibrary(r, resourceResolver(actor))),
    completeRows(workspace, "forum_records", mine, [
      "$id",
      "owner",
      "kind",
      "topic",
      "title",
      "body",
      "status",
    ]),
    completeRows(workspace, "collaboration_inquiries", mine, [
      "$id",
      "owner",
      "pathway",
      "title",
      "body",
      "status",
    ]),
    completeRows(workspace, "inquiry_messages", mine, [
      "$id",
      "owner",
      "inquiryId",
      "direction",
      "body",
      "at",
    ]),
    completeRows(
      dataClient().tables,
      APPWRITE.tables.purchaseEntitlements,
      Query.equal("user_id", actor.id),
      ["$id", "user_id", "publication_id", "status", "$createdAt", "$updatedAt"],
    ),
  ]);
  return buildMemberExport(actor, {
    identity,
    profile: profile && {
      owner: profile.user_id,
      displayName: profile.display_name,
      bio: profile.bio ?? "",
    },
    library,
    forum: forum.map((r) => ({
      id: r.$id,
      owner: r.owner,
      kind: r.kind,
      topic: r.topic,
      title: r.title,
      body: r.body,
      status: r.status,
    })),
    inquiries: inquiries.map((r) => ({
      id: r.$id,
      owner: r.owner,
      pathway: r.pathway,
      title: r.title,
      body: r.body,
      status: r.status,
    })),
    messages: messages.map((r) => ({
      id: r.$id,
      owner: r.owner,
      inquiryId: r.inquiryId,
      direction: r.direction,
      body: r.body,
      at: r.at,
    })),
    grants: grants.map((r) => ({
      id: r.$id,
      owner: r.user_id,
      publicationId: r.publication_id,
      status: r.status,
      createdAt: r.$createdAt,
      updatedAt: r.$updatedAt,
    })),
  });
}

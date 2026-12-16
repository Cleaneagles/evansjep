import { APPWRITE } from "@/lib/appwrite/config";
import { gate, reply } from "@/lib/appwrite/http";
import { authorizedFile, isVerifiedMember, validId } from "@/lib/appwrite/policy";
import { currentMember, dataClient, Query } from "@/lib/appwrite/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ publicationId: string }> }) {
  const denied = gate(request);
  if (denied) return denied;
  const user = await currentMember().catch(() => null);
  if (!isVerifiedMember(user)) return reply({ error: "Verified member required." }, 403);
  const { publicationId } = await params;
  if (!validId(publicationId)) return reply({ error: "Publication unavailable." }, 404);
  try {
    const { tables, storage } = dataClient();
    const databaseId = APPWRITE.databaseId;
    const grants = await tables.listRows({
      databaseId,
      tableId: APPWRITE.tables.purchaseEntitlements,
      ttl: 0,
      queries: [
        Query.equal("user_id", user.$id),
        Query.equal("publication_id", publicationId),
        Query.limit(2),
      ],
    });
    if (grants.rows.length !== 1 || grants.rows[0].status !== "active")
      return reply({ error: "Download unavailable." }, 404);
    const grant = grants.rows[0];
    const row = await tables.getRow({
      databaseId,
      tableId: APPWRITE.tables.publications,
      rowId: publicationId,
    });
    const fileId = authorizedFile(
      user,
      publicationId,
      { user_id: grant.user_id, publication_id: grant.publication_id, status: grant.status },
      { $id: row.$id, status: row.status, format: row.format, private_file_id: row.private_file_id },
    );
    if (!fileId) return reply({ error: "Download unavailable." }, 404);
    const bucketId = APPWRITE.protectedBooksBucketId;
    const bytes = await storage.getFileDownload({ bucketId, fileId });
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="publication.${row.format === "pdf" ? "pdf" : "epub"}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    return reply({ error: "Download unavailable." }, 404);
  }
}

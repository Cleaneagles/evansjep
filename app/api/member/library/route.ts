import { APPWRITE } from "@/lib/appwrite/config";
import { gate, reply } from "@/lib/appwrite/http";
import { currentMember, dataClient, Query } from "@/lib/appwrite/server";
import { isVerifiedMember, validId } from "@/lib/appwrite/policy";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  const user = await currentMember().catch(() => null);
  if (!isVerifiedMember(user)) return reply({ error: "Verified membership required." }, 403);
  try {
    const { tables } = dataClient(),
      databaseId = APPWRITE.databaseId;
    const grants = await tables.listRows({
      databaseId,
      tableId: APPWRITE.tables.purchaseEntitlements,
      ttl: 0,
      queries: [Query.equal("user_id", user.$id), Query.equal("status", "active"), Query.limit(100)],
    });
    const ids = [
      ...new Set(
        grants.rows
          .filter((r) => r.user_id === user.$id && r.status === "active" && validId(r.publication_id))
          .map((r) => r.publication_id as string),
      ),
    ];
    if (!ids.length) return reply({ publications: [] });
    const result = await tables.listRows({
      databaseId,
      tableId: APPWRITE.tables.publications,
      ttl: 0,
      queries: [
        Query.equal("$id", ids),
        Query.equal("status", "approved"),
        Query.equal("format", ["pdf", "epub"]),
        Query.limit(100),
      ],
    });
    return reply({
      publications: result.rows
        .filter(
          (r) => ids.includes(r.$id) && r.status === "approved" && ["pdf", "epub"].includes(r.format),
        )
        .map((r) => ({ id: r.$id, title: r.title, format: r.format })),
    });
  } catch {
    return reply({ error: "Member library unavailable." }, 503);
  }
}

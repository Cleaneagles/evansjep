import { readPages } from "@/lib/appwrite/pages";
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
    const grants = await readPages((page) =>
      tables.listRows({
        databaseId,
        tableId: APPWRITE.tables.purchaseEntitlements,
        ttl: 0,
        queries: [Query.equal("user_id", user.$id), Query.equal("status", "active"), ...page],
      }),
    );
    const ids = [
      ...new Set(
        grants
          .filter((r) => r.user_id === user.$id && r.status === "active" && validId(r.publication_id))
          .map((r) => r.publication_id as string),
      ),
    ];
    if (!ids.length) return reply({ publications: [] });
    const publications = [];
    // Keep each ID filter below the provider query length limit.
    for (let start = 0; start < ids.length; start += 50) {
      const batch = ids.slice(start, start + 50);
      const result = await tables.listRows({
        databaseId,
        tableId: APPWRITE.tables.publications,
        ttl: 0,
        queries: [
          Query.equal("$id", batch),
          Query.equal("status", "approved"),
          Query.equal("format", ["pdf", "epub"]),
          Query.limit(batch.length),
        ],
      });
      for (const row of result.rows) {
        if (
          batch.includes(row.$id) &&
          row.status === "approved" &&
          ["pdf", "epub"].includes(row.format)
        ) {
          publications.push({ id: row.$id, title: row.title, format: row.format });
        }
      }
    }
    return reply({ publications });
  } catch {
    return reply({ error: "Member library unavailable." }, 503);
  }
}

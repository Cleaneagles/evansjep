import { readPages } from "@/lib/appwrite/pages";
import { APPWRITE } from "@/lib/appwrite/config";
import { gate, reply } from "@/lib/appwrite/http";
import { dataClient, Query } from "@/lib/appwrite/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Local acceptance only. The public editorial register remains Git-based.
export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  try {
    const { tables } = dataClient();
    const rows = await readPages((page) =>
      tables.listRows({
        databaseId: APPWRITE.databaseId,
        tableId: APPWRITE.tables.publications,
        ttl: 0,
        queries: [
          Query.equal("status", "approved"),
          Query.equal("format", ["pdf", "epub"]),
          Query.select(["$id", "slug", "title", "summary", "format", "status"]),
          ...page,
        ],
      }),
    );
    return reply({
      publications: rows
        .filter((row) => row.status === "approved" && ["pdf", "epub"].includes(row.format))
        .map((row) => ({
          id: row.$id,
          slug: row.slug,
          title: row.title,
          summary: row.summary ?? null,
          format: row.format,
        })),
    });
  } catch {
    return reply({ error: "Catalogue unavailable." }, 503);
  }
}

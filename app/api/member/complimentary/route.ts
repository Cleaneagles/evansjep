import { APPWRITE } from "@/lib/appwrite/config";
import { gate, reply, readJson } from "@/lib/appwrite/http";
import {
  complimentaryAvailable,
  complimentaryClient,
  currentMember,
  ID,
  Query,
} from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import {
  canAdministerComplimentary,
  complimentaryCommand,
  eligibleComplimentary,
  mayRevokeComplimentary,
} from "@/lib/complimentary";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  if (!complimentaryAvailable())
    return reply({ error: "Complimentary access review unavailable." }, 503);
  const user = await currentMember().catch(() => null);
  if (!isVerifiedMember(user)) return reply({ error: "Verified membership required." }, 403);
  let raw: unknown;
  try {
    raw = await readJson(request);
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }
  const parsed = complimentaryCommand.safeParse(raw);
  if (!parsed.success) return reply({ error: "Invalid request." }, 400);
  const command = parsed.data;
  if (!canAdministerComplimentary({ id: user.$id, verified: true, labels: user.labels }, command))
    return reply({ error: "Administrator authority and independent target required." }, 403);
  try {
    const { tables, users } = complimentaryClient(),
      databaseId = APPWRITE.databaseId;
    const tableId = APPWRITE.tables.purchaseEntitlements;
    const transaction = await tables.createTransaction({ ttl: 30 }),
      transactionId = transaction.$id;
    let committed = false;
    try {
      let grantId: string;
      const result = await tables.listRows({
        transactionId,
        databaseId,
        tableId,
        ttl: 0,
        queries: [
          Query.equal("user_id", command.memberId),
          Query.equal("publication_id", command.publicationId),
          Query.limit(2),
        ],
      });
      if (command.action === "issue") {
        if (result.rows.length) return reply({ error: "An entitlement already exists." }, 409);
        const [target, publication] = await Promise.all([
          users.get({ userId: command.memberId }),
          tables.getRow({
            databaseId,
            tableId: APPWRITE.tables.publications,
            rowId: command.publicationId,
            transactionId,
          }),
        ]);
        if (
          !eligibleComplimentary(
            target,
            {
              $id: publication.$id,
              status: publication.status,
              format: publication.format,
              private_file_id: publication.private_file_id,
            },
            command,
          )
        )
          return reply({ error: "Target member or edition unavailable." }, 404);
        grantId = ID.unique();
        await tables.createRow({
          databaseId,
          tableId,
          rowId: grantId,
          transactionId,
          permissions: [],
          data: {
            user_id: command.memberId,
            publication_id: command.publicationId,
            status: "active",
            source_reference: `complimentary:${user.$id}:${ID.unique()}`,
          },
        });
      } else {
        if (result.rows.length !== 1) return reply({ error: "Complimentary grant unavailable." }, 404);
        const row = result.rows[0];
        if (
          !mayRevokeComplimentary(
            {
              user_id: row.user_id,
              publication_id: row.publication_id,
              status: row.status,
              source_reference: row.source_reference,
            },
            command,
          )
        )
          return reply({ error: "Complimentary grant unavailable." }, 404);
        grantId = row.$id;
        await tables.updateRow({
          databaseId,
          tableId,
          rowId: grantId,
          transactionId,
          permissions: [],
          data: { status: "revoked" },
        });
      }
      await tables.createRow({
        databaseId,
        tableId: "workspace_audit",
        rowId: ID.unique(),
        permissions: [],
        transactionId,
        data: {
          actor: user.$id,
          operation: "complimentary-" + command.action,
          resourceKind: "entitlement",
          resourceId: grantId,
          at: new Date().toISOString(),
          outcome: "success",
        },
      });
      await tables.updateTransaction({ transactionId, commit: true });
      committed = true;
      return reply({
        message:
          command.action === "issue" ? "Complimentary access issued." : "Complimentary access revoked.",
      });
    } finally {
      if (!committed) await tables.updateTransaction({ transactionId, rollback: true }).catch(() => {});
    }
  } catch (e) {
    if (typeof e === "object" && e !== null && "code" in e && e.code === 409)
      return reply({ error: "Grant changed; refresh." }, 409);
    return reply({ error: "Complimentary operation unavailable." }, 503);
  }
}

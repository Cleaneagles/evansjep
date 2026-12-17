import { gate, readJson, reply } from "@/lib/appwrite/http";
import { currentMember, memberExportAvailable } from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { exportConsent } from "@/lib/member-data-export";
import { appwriteMemberExport } from "@/lib/appwrite/member-export";
import { appwriteWorkspace } from "@/lib/appwrite/workspace-store";
import { WorkspaceError } from "@/lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  if (!memberExportAvailable()) return reply({ error: "Account data export unavailable." }, 503);
  const user = await currentMember().catch(() => null);
  if (!isVerifiedMember(user)) return reply({ error: "Verified membership required." }, 403);
  const parsed = exportConsent.safeParse(await readJson(request, 512).catch(() => null));
  if (!parsed.success) return reply({ error: "Explicit export consent required." }, 400);
  try {
    const actor = { id: user.$id, verified: true, labels: user.labels };
    if (!(await appwriteWorkspace().claim(actor.id, "member-export", Math.floor(Date.now() / 60000))))
      return reply({ error: "Wait one minute before retrying the export." }, 429);
    const result = await appwriteMemberExport(actor, {
      owner: user.$id,
      name: user.name,
      email: user.email,
      verified: true,
    });
    // Recheck the session before sending a potentially lengthy private snapshot.
    const latest = await currentMember().catch(() => null);
    if (!isVerifiedMember(latest) || latest.$id !== actor.id)
      return reply({ error: "Verified membership required." }, 403);
    return reply(result);
  } catch (e) {
    return e instanceof WorkspaceError
      ? reply({ error: e.message }, e.status)
      : reply({ error: "Account data export unavailable. No partial export was returned." }, 503);
  }
}

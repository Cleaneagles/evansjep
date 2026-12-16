import { gate, reply, readJson } from "@/lib/appwrite/http";
import { currentMember, libraryAvailable } from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { appwriteLibrary, closureRequests } from "@/lib/appwrite/library-store";
import { resourceResolver } from "@/lib/appwrite/library-resources";
import { ownedLibrary, mutateLibrary, visibleLibrary } from "@/lib/member-library";
import { WorkspaceError, canReviewInquiries } from "@/lib/workspace";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
async function actor() {
  const u = await currentMember().catch(() => null);
  return isVerifiedMember(u) ? { id: u.$id, verified: true, labels: u.labels } : null;
}
function failure(e: unknown) {
  return e instanceof WorkspaceError
    ? reply({ error: e.message }, e.status)
    : reply({ error: "Account library unavailable." }, 503);
}
export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  if (!libraryAvailable()) return reply({ error: "Account library not available." }, 503);
  const a = await actor();
  if (!a) return reply({ error: "Verified membership required." }, 403);
  try {
    if (new URL(request.url).searchParams.get("view") === "closures") {
      if (!canReviewInquiries(a)) return reply({ error: "Administrative authority required." }, 403);
      return reply({ requests: await closureRequests() });
    }
    const resolv = resourceResolver(a);
    return reply(await visibleLibrary(await ownedLibrary(appwriteLibrary(), a), resolv));
  } catch (e) {
    return failure(e);
  }
}
export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  if (!libraryAvailable()) return reply({ error: "Account library not available." }, 503);
  const a = await actor();
  if (!a) return reply({ error: "Verified membership required." }, 403);
  let data: unknown;
  try {
    data = await readJson(request, 30000);
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }
  try {
    const resolv = resourceResolver(a);
    const snapshot = await mutateLibrary(appwriteLibrary(), a, data, resolv);
    return reply(await visibleLibrary(snapshot, resolv));
  } catch (e) {
    return failure(e);
  }
}

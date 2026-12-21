import { gate, reply, readJson } from "@/lib/appwrite/http";
import { currentMember, editorialAvailable } from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { appwriteEditorial } from "@/lib/appwrite/editorial-store";
import { editorialList, editorialHistory, mutateEditorial, slugSchema } from "@/lib/editorial-workflow";
import { WorkspaceError } from "@/lib/workspace";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
function failure(e: unknown) {
  return e instanceof WorkspaceError
    ? reply({ error: e.message }, e.status)
    : reply({ error: "Editorial service unavailable." }, 503);
}
async function actor() {
  const u = await currentMember().catch(() => null);
  return isVerifiedMember(u) ? { id: u.$id, verified: true, labels: u.labels } : null;
}
export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  if (!editorialAvailable()) return reply({ error: "Editorial review unavailable." }, 503);
  const a = await actor();
  if (!a) return reply({ error: "Verified membership required." }, 403);
  try {
    const slug = new URL(request.url).searchParams.get("slug");
    if (slug !== null && !slugSchema.safeParse(slug).success)
      return reply({ error: "Invalid record." }, 400);
    const store = appwriteEditorial();
    return reply(
      slug
        ? { history: await editorialHistory(store, a, slug) }
        : { records: await editorialList(store, a) },
    );
  } catch (e) {
    return failure(e);
  }
}
export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  if (!editorialAvailable()) return reply({ error: "Editorial review unavailable." }, 503);
  const a = await actor();
  if (!a) return reply({ error: "Verified membership required." }, 403);
  let data: unknown;
  try {
    data = await readJson(request, 80000);
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }
  try {
    return reply({ record: await mutateEditorial(appwriteEditorial(), a, data) }, 201);
  } catch (e) {
    return failure(e);
  }
}

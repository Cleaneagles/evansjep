import { gate, reply, readJson } from "@/lib/appwrite/http";
import { currentMember, workspaceAvailable } from "@/lib/appwrite/server";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { appwriteWorkspace } from "@/lib/appwrite/workspace-store";
import {
  executeWorkspace,
  forumView,
  ownerInquiries,
  reviewQueue,
  participation,
  inquiryConversation,
  workspaceAudit,
  WorkspaceError,
} from "@/lib/workspace";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
function errorReply(error: unknown) {
  return error instanceof WorkspaceError
    ? reply({ error: error.message }, error.status)
    : reply({ error: "Workspace service unavailable." }, 503);
}
async function actor() {
  const user = await currentMember().catch(() => null);
  return isVerifiedMember(user) ? { id: user.$id, verified: true, labels: user.labels } : null;
}
export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  if (!workspaceAvailable()) return reply({ error: "Workspace service unavailable." }, 503);
  const user = await actor();
  if (!user) return reply({ error: "Verified membership required." }, 403);
  try {
    const params = new URL(request.url).searchParams,
      view = params.get("view");
    const store = appwriteWorkspace();
    if (view === "forum") return reply(await forumView(store, user, params.get("category") ?? ""));
    if (view === "inquiries") return reply({ inquiries: await ownerInquiries(store, user) });
    if (view === "review") return reply(await reviewQueue(store, user));
    if (view === "participation") return reply({ records: await participation(store, user) });
    if (view === "conversation")
      return reply({ messages: await inquiryConversation(store, user, params.get("id") ?? "") });
    if (view === "audit") return reply({ events: await workspaceAudit(store, user) });
    return reply({ error: "Invalid view." }, 400);
  } catch (error) {
    return errorReply(error);
  }
}
export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  if (!workspaceAvailable()) return reply({ error: "Workspace service unavailable." }, 503);
  const user = await actor();
  if (!user) return reply({ error: "Verified membership required." }, 403);
  let data: unknown;
  try {
    data = await readJson(request);
  } catch {
    return reply({ error: "Invalid request." }, 400);
  }
  try {
    return reply(await executeWorkspace(appwriteWorkspace(), user, data), 201);
  } catch (error) {
    return errorReply(error);
  }
}

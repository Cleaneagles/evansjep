import { gate, readJson, reply } from "@/lib/appwrite/http";
import { currentMember } from "@/lib/appwrite/server";
import { commercialSeat, commercialSeats } from "@/lib/commercial-access";
import { approvalView, decide, initialEnquiries } from "@/lib/commercial-approvals";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// One local process, synthetic fixtures only. Never read the live correspondence store.
let records = initialEnquiries();
async function handle(request: Request, mutation: boolean) {
  const denied = gate(request, mutation);
  if (denied) return denied;
  if (!commercialSeats(process.env)) return reply({ error: "Commercial review unavailable." }, 503);
  let body: unknown;
  if (mutation) {
    try {
      body = await readJson(request, 1024);
    } catch {
      return reply({ error: "Invalid decision." }, 400);
    }
  }
  const member = await currentMember().catch(() => null);
  const seat = commercialSeat(process.env, member);
  if (!seat) return reply({ error: "Commercial review access required." }, 403);
  const now = Date.now();
  // No await between version comparison, decision and audit replacement.
  if (mutation) {
    const result = decide(records, seat, body, now);
    if (!result.ok) return reply({ error: result.status === 409
      ? "This enquiry changed. Refresh before deciding." : "Decision unavailable." }, result.status);
    records = result.records;
  }
  return reply({ seat, enquiries: approvalView(records, seat, now) });
}
export function GET(request: Request) {
  return handle(request, false);
}
export function POST(request: Request) {
  return handle(request, true);
}

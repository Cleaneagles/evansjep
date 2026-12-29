import { gate, readJson, reply } from "@/lib/appwrite/http";
import { commercialClient, currentMember } from "@/lib/appwrite/server";
import { commercialJournalConfig, commercialSeat } from "@/lib/commercial-access";
import { appwriteCommercialStore } from "@/lib/appwrite/commercial-store";
import { readCommercialJournal, writeCommercialJournal } from "@/lib/commercial-journal";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function handle(request: Request, mutation: boolean) {
  const denied = gate(request, mutation);
  if (denied) return denied;
  const config = commercialJournalConfig(process.env);
  if (!config) return reply({ error: "Commercial review unavailable." }, 503);
  let body: unknown;
  if (mutation) {
    try {
      body = await readJson(request, 1024);
    } catch {
      return reply({ error: "Invalid decision." }, 400);
    }
  }
  const member = await currentMember().catch(() => null);
  if (!member || !commercialSeat(process.env, member)) return reply({ error: "Commercial review access required." }, 403);
  try {
    const store = appwriteCommercialStore(commercialClient());
    const stillAssigned = async () => {
      const fresh = await currentMember();
      return fresh?.$id === member.$id && commercialSeat(process.env, fresh) === config.assignments.get(member.$id);
    };
    if (mutation) {
      const result = await writeCommercialJournal(store, config, member.$id, body, Date.now, stillAssigned);
      if (!result.ok) return reply({ error: result.status === 409
        ? "This enquiry changed. Refresh before deciding." : "Decision unavailable." }, result.status);
    }
    const snapshot = await readCommercialJournal(store, config, member.$id, Date.now());
    return snapshot && await stillAssigned() ? reply(snapshot) : reply({ error: "Commercial review access required." }, 403);
  } catch {
    // An uncertain write may have committed. Never retry automatically or fall back to memory.
    return reply({ error: "Commercial journal unavailable. Refresh before continuing." }, 503);
  }
}
export function GET(request: Request) {
  return handle(request, false);
}
export function POST(request: Request) {
  return handle(request, true);
}

// Read-only. Keep the previous checkpoint in a separate trusted location.
import { readFile } from "node:fs/promises";
import { acceptanceTarget } from "../lib/appwrite/acceptance.ts";
import { commercialJournalConfig } from "../lib/commercial-access.ts";
import { checkpointCommercialJournal } from "../lib/commercial-journal.ts";

const target = acceptanceTarget(process.env);
const config = commercialJournalConfig(process.env);
const [, , mode, file] = process.argv;
const initial = mode === "--initial" && process.argv.length === 3;
const compare = mode === "--compare" && process.argv.length === 4 && Boolean(file);
if ((!initial && !compare) || !target || !config || target.projectId !== "evans-jep-acceptance" ||
    target.endpoint !== "https://nyc.cloud.appwrite.io/v1" || process.env.EJ_COMMERCIAL_SEED_ALLOWED === "true") {
  console.error("BLOCKED | Check the isolated review configuration, seed switch and arguments. No provider calls made.");
  process.exitCode = 2;
} else {
  try {
    const prior = compare ? JSON.parse(await readFile(file, "utf8")) : undefined;
    const { Client, TablesDB } = await import("node-appwrite");
    const { appwriteCommercialStore } = await import("../lib/appwrite/commercial-store.ts");
    const client = new Client().setEndpoint(target.endpoint).setProject(target.projectId).setKey(process.env.APPWRITE_COMMERCIAL_KEY);
    const store = appwriteCommercialStore(new TablesDB(client));
    const checkpoint = await checkpointCommercialJournal(store, config, prior);
    console.log(JSON.stringify(checkpoint));
  } catch {
    console.error("BLOCKED | Cannot verify journal continuity. Preserve the trusted checkpoint and investigate.");
    process.exitCode = 1;
  }
}

// Explicit isolated acceptance operation; running without confirmation makes no network calls.
import { acceptanceTarget } from "../lib/appwrite/acceptance.ts";
import { commercialJournalConfig } from "../lib/commercial-access.ts";
import { seedCommercialJournal } from "../lib/commercial-journal.ts";

const env = process.env;
const target = acceptanceTarget(env);
const config = commercialJournalConfig(env);
if (process.argv.length !== 3 || process.argv[2] !== "--seed" ||
    env.EJ_COMMERCIAL_SEED_ALLOWED !== "true" || !target || !config ||
    target.projectId !== "evans-jep-acceptance" || target.endpoint !== "https://nyc.cloud.appwrite.io/v1") {
  console.error("BLOCKED | Explicit isolated synthetic journal seed required. No provider calls made.");
  process.exitCode = 2;
} else {
  try {
    const { Client, TablesDB } = await import("node-appwrite");
    const { appwriteCommercialStore } = await import("../lib/appwrite/commercial-store.ts");
    const sdk = new TablesDB(new Client().setEndpoint(target.endpoint).setProject(target.projectId).setKey(env.APPWRITE_COMMERCIAL_KEY));
    await seedCommercialJournal(appwriteCommercialStore(sdk), config);
    console.log("PASS | Two synthetic journal genesis chains verified.");
  } catch {
    console.error("BLOCKED | Journal seeding or validation failed. Do not delete or reset existing records.");
    process.exitCode = 1;
  }
}

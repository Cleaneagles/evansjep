import { acceptanceTarget } from "../lib/appwrite/acceptance.ts";
import { journalSchemaReady } from "../lib/appwrite/journal-schema.ts";

const target = acceptanceTarget(process.env);
const key = process.env.APPWRITE_COMMERCIAL_INSPECT_KEY?.trim();
if (process.argv.length !== 3 || process.argv[2] !== "--inspect" || !target ||
    target.projectId !== "evans-jep-acceptance" || target.endpoint !== "https://nyc.cloud.appwrite.io/v1" ||
    !key || key === process.env.APPWRITE_COMMERCIAL_KEY?.trim() || process.env.EJ_COMMERCIAL_SEED_ALLOWED === "true") {
  console.error("BLOCKED | Isolated metadata inspection requires a separate read key. No provider calls made.");
  process.exitCode = 2;
} else {
  try {
    const { Client, TablesDB } = await import("node-appwrite");
    const tables = new TablesDB(new Client().setEndpoint(target.endpoint).setProject(target.projectId).setKey(key));
    const table = await tables.getTable({ databaseId: "evans_jep_core", tableId: "commercial_journal_v1" });
    if (!journalSchemaReady(table)) throw new Error("Schema mismatch");
    console.log("PASS | Journal table metadata matched. Session permissions remain untested.");
  } catch {
    console.error("BLOCKED | Journal schema or permissions could not be confirmed. No rows accessed.");
    process.exitCode = 1;
  }
}

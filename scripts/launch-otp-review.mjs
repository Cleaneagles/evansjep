// Run only in a fresh local checkout. Secrets are prompted without echo; never stored to disk.
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { acceptanceTarget } from "../lib/appwrite/acceptance.ts";
import { otpRoles } from "../lib/appwrite/otp-review.ts";
import {
  cleanOtpCheckout, otpFixtureNames, otpLaunchInputsValid, otpLocalOrigin, otpRuntimeBase, prepareOtpRuntime,
} from "../lib/appwrite/otp-local.ts";

const help = `Evans Jep — isolated Gmail activation
  --check   Read-only existing account preflight (no session, email or server).
  --launch  Run preflight, then open a loopback-only activation interface.
  --help    Show this help.

Requires a fresh local checkout, Node 24 and npm ci. Run npm run build before --launch.
Use only the two one-scope keys in the NYC Evans Jep Acceptance project.
Prompt input is hidden. Keys live only in process environment/memory.
Do not paste keys or OTP codes into chat or deploy this interface.
`;

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log(help);
    return;
  }
  const mode = args.length === 1 ? args[0] : "";
  if (!["--check", "--launch"].includes(mode) || !process.stdin.isTTY || !process.stdout.isTTY ||
      process.versions.node.split(".")[0] !== "24" || !otpRuntimeBase(process.env))
    throw new Error("Interactive local Node 24 only");
  const root = fileURLToPath(new URL("..", import.meta.url));
  if (!cleanOtpCheckout(readdirSync(root))) throw new Error("Use a fresh checkout; remove no existing files");
  const next = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
  if (!existsSync(next) || (mode === "--launch" && !existsSync(new URL("../.next/BUILD_ID", import.meta.url))))
    throw new Error("Install dependencies and build the clean checkout first");

  const sink = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const reader = createInterface({ input: process.stdin, output: sink, terminal: true });
  const controller = new AbortController();
  reader.on("SIGINT", () => controller.abort());
  const hidden = async prompt => {
    process.stdout.write(prompt + " (hidden): ");
    try { return (await reader.question("", { signal: controller.signal })).trim(); }
    finally { process.stdout.write("\n"); }
  };

  let inputs;
  try {
    console.log("NYC isolated acceptance only. Copy each key directly from its Appwrite console entry.");
    const confirmation = await hidden("Type ISOLATED to confirm both keys are scoped to Evans Jep Acceptance");
    if (confirmation !== "ISOLATED") return;
    const directoryKey = await hidden("EJ G10G Directory Read — users.read");
    const sessionKey = await hidden("EJ G10G Session Exchange — sessions.write");
    const ids = {};
    for (const role of otpRoles) {
      ids[role] = await hidden(`Existing user ID for ${otpFixtureNames[role]}`);
    }
    inputs = { directoryKey, sessionKey, ids };
  } finally {
    reader.close();
    sink.end();
  }

  if (!otpLaunchInputsValid(inputs)) throw new Error("Invalid or overlapping assignments or keys");
  const base = otpRuntimeBase(process.env);
  const target = base && acceptanceTarget(base);
  if (!target) throw new Error("Unexpected project");
  const { Client, Users } = await import("node-appwrite");
  const users = new Users(new Client().setEndpoint(target.endpoint).setProject(target.projectId).setKey(inputs.directoryKey));
  const result = await prepareOtpRuntime(process.env, inputs, userId => users.get({ userId }));
  if (!result) throw new Error("Existing identity preflight failed");
  console.log("PASS | Four existing active synthetic identities and distinct Gmail aliases at one inbox.");
  for (const item of result.evidence) {
    console.log(`${item.role}: email ${item.emailVerified ? "verified" : "pending"}; MFA ${item.mfaEnabled ? "enabled" : "not enabled"}`);
  }
  console.log("The directory key worked. The session key's live exchange is NOT verified yet.");
  if (mode === "--check") return;

  console.log(`Open ${otpLocalOrigin}/account/otp-review on this computer. Codes are sent only after your click.`);
  console.log("Sign out between identities. Press Ctrl+C when finished; revoke the acceptance keys and sessions after testing.");
  const child = spawn(process.execPath, [next, "start", "--hostname", "127.0.0.1", "--port", "4179"], {
    cwd: root,
    env: result.env,
    stdio: "inherit",
    shell: false,
  });
  const stop = () => { if (!child.killed) child.kill("SIGTERM"); };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  try {
    const status = await new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
    });
    process.exitCode = status;
  } finally {
    process.removeListener("SIGINT", stop);
    process.removeListener("SIGTERM", stop);
  }
}

try { await main(); }
catch {
  // Exceptions can contain provider details. Do not expose them or a credential in output.
  console.error("BLOCKED | Local OTP preparation failed. Check Node 24, clean checkout, installation/build, isolated key scopes, network access and the four exact account IDs. No automatic email sent.");
  process.exitCode = 1;
}

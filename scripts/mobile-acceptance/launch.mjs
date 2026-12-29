import { readFileSync, readdirSync, realpathSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { acquireMobileLock, mobileRuntimeAllowed } from "../../lib/appwrite/otp-mobile-runtime.ts";
import { cleanOtpCheckout, otpFixtureNames, otpLaunchInputsValid, prepareOtpRuntime } from "../../lib/appwrite/otp-local.ts";
import { otpIdentity, otpRoles } from "../../lib/appwrite/otp-review.ts";
import { createOtpCoordinator } from "../../lib/appwrite/otp-challenge.ts";
import { activateMobileRole } from "../../lib/appwrite/otp-mobile.ts";

const help = "Evans Jep Android acceptance (review only)\n--doctor: offline Android and pinned SDK preflight; no secrets\n--check: read-only synthetic account directory preflight\n--activate: interactive sign-in and separate email verification; requires later acceptance approval\nNo web server, MFA mutation, production access or automatic email.\nNever share credentials or codes in chat.";
const root = fileURLToPath(new URL("../..", import.meta.url));
const packageDir = fileURLToPath(new URL(".", import.meta.url));
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log(help);
    return;
  }
  const mode = args.length === 1 ? args[0] : "";
  if (!["--doctor", "--check", "--activate"].includes(mode)) throw new Error("Invalid mode");
  const runtime = {
    platform: process.platform, arch: process.arch, node: process.versions.node,
    root: realpathSync(root), exec: realpathSync(process.execPath),
    home: realpathSync(process.env.HOME || "/"), prefix: realpathSync(process.env.PREFIX || "/"),
    tty: Boolean(process.stdin.isTTY && process.stdout.isTTY), env: process.env,
  };
  if (!mobileRuntimeAllowed(runtime) || !cleanOtpCheckout(readdirSync(root)) ||
      !cleanOtpCheckout(readdirSync(packageDir))) throw new Error("Android private runtime required");
  // Refuse a fallback to root web dependencies, and require the exact isolated pinned package.
  const sdkPath = new URL("./node_modules/node-appwrite/package.json", import.meta.url);
  if (JSON.parse(readFileSync(sdkPath, "utf8")).version !== "33.0.0") throw new Error("Pinned SDK missing");
  const { Account, Client, Users } = await import("node-appwrite");
  for (const method of ["createEmailToken", "createSession", "get", "getSession", "deleteSession",
    "createEmailVerificationOTP", "updateEmailVerificationOTP"]) {
    if (typeof Account.prototype[method] !== "function") throw new Error("SDK contract unavailable");
  }
  if (typeof Client !== "function" || typeof Users.prototype.get !== "function") throw new Error("SDK unavailable");
  console.log("PASS | Local ARM64 Node 24, private Termux paths, clean checkout, SDK 33.0.0 method contract.");
  if (mode === "--doctor") return;

  const release = acquireMobileLock(packageDir);
  const sink = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const reader = createInterface({ input: process.stdin, output: sink, terminal: true });
  const controller = new AbortController();
  const stop = () => controller.abort();
  reader.on("SIGINT", stop);
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  const hidden = async prompt => {
    if (controller.signal.aborted) throw new Error("Cancelled");
    process.stdout.write(prompt + " (hidden): ");
    try { return (await reader.question("", { signal: controller.signal })).trim(); }
    finally { process.stdout.write("\n"); }
  };
  try {
    if (await hidden("Type ISOLATED to confirm acceptance-only credentials") !== "ISOLATED") return;
    const directoryKey = await hidden("EJ Directory Read (users.read)");
    const sessionKey = await hidden("EJ Session Exchange (sessions.write)");
    const ids = {};
    for (const role of otpRoles) ids[role] = await hidden("Existing ID: " + otpFixtureNames[role]);
    const inputs = { directoryKey, sessionKey, ids };
    if (!otpLaunchInputsValid(inputs)) throw new Error("Invalid fixture configuration");
    const { mobileProvider } = await import("./provider.ts");
    const provider = mobileProvider(directoryKey, sessionKey);
    const prepared = await prepareOtpRuntime(runtime.env, inputs, userId => provider.directory(userId));
    if (!prepared) throw new Error("Directory validation failed");
    console.log("PASS | Four exact active synthetic accounts, unique IDs and distinct Gmail plus aliases.");
    for (const item of prepared.evidence) {
      console.log(item.role + ": email " + (item.emailVerified ? "verified" : "pending") +
        "; MFA " + (item.mfaEnabled ? "enabled" : "not enabled"));
    }
    console.log("Read-only preflight does not establish session authority.");
    if (mode === "--check") return;
    if (prepared.evidence.some(item => item.mfaEnabled)) throw new Error("Existing MFA requires separate flow");
    if (await hidden("Type ACTIVATE SYNTHETIC ONLY after separate live approval") !== "ACTIVATE SYNTHETIC ONLY") return;
    const coordinator = createOtpCoordinator();
    for (const role of otpRoles) {
      const identity = otpIdentity(prepared.env, role);
      if (!identity || controller.signal.aborted) throw new Error("Activation stopped");
      const result = await activateMobileRole(identity, provider, {
        confirm: async (seat, action) => {
          const phrase = action === "sign-in" ? "SEND " + seat : "VERIFY " + seat;
          return (await hidden("Type " + phrase + " to request this email")) === phrase;
        },
        code: (seat, action) => hidden(seat + " " + action + " code, or Enter to cancel"),
        cancelled: () => controller.signal.aborted,
      }, coordinator);
      console.log(role + ": " + result.result + (result.sessionRevoked ? "; session revoked" : ""));
      if (result.result !== "passed") {
        if (("cleanupUncertain" in result) && result.cleanupUncertain) {
          console.error("STOP | Session outcome uncertain. Inspect and revoke isolated sessions before any retry.");
        }
        process.exitCode = 1;
        return;
      }
    }
    console.log("PASS | Sign-in, provider email verification and session revocation for four synthetic roles.");
    console.log("MFA enrollment/challenge, membership authorization, journal isolation and browser integration remain gated.");
  } finally {
    reader.close();
    sink.end();
    process.removeListener("SIGINT", stop);
    process.removeListener("SIGTERM", stop);
    release();
  }
}
try { await main(); }
catch {
  console.error("BLOCKED | Private Android preflight or activation failed. No automatic retry. Inspect isolated sessions if activation had started.");
  process.exitCode = 1;
}

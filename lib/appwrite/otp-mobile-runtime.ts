import { closeSync, fstatSync, lstatSync, openSync, unlinkSync } from "node:fs";
import { join } from "node:path";

// A compatibility/preflight guard, not a tamper-resistant device attestation.
const termuxPaths = ["/data/data/com.termux/files", "/data/user/0/com.termux/files"];
const inside = (path: string, parent: string) => path.startsWith(parent + "/");
export function mobileRuntimeAllowed(input: {
  platform: string; arch: string; node: string; root: string; exec: string; home: string;
  prefix: string; tty: boolean; env: NodeJS.ProcessEnv;
}) {
  if (!input.tty || !["android", "linux"].includes(input.platform) ||
      input.arch !== "arm64" || input.node.split(".")[0] !== "24") return false;
  // Check actual canonical private paths; never allow shared storage or a remote/hosted terminal.
  const base = termuxPaths.find(path => input.home === path + "/home");
  if (!base || input.prefix !== base + "/usr" ||
      !inside(input.root, input.home) || !inside(input.exec, input.prefix)) return false;
  // No inherited provider or production config, debug/injection/proxy/TLS override; no SSH/CI.
  return !Object.entries(input.env).some(([key, value]) =>
    Boolean(value) && /^(APPWRITE_|EJ_|NEXT_PUBLIC_|VERCEL|CI$|GITHUB_ACTIONS$|SSH_|NODE_OPTIONS$|NODE_PATH$|NODE_EXTRA_CA_CERTS$|NODE_TLS_REJECT_UNAUTHORIZED$|SSL_CERT_(FILE|DIR)$|(?:HTTPS?|ALL|NO)_PROXY$|LD_LIBRARY_PATH$|LD_PRELOAD$)/iu.test(key));
}

// Prevent concurrent launches from one clean checkout. A killed process leaves a stale
// marker and requires administrative cleanup before a retry. Never store IDs or secrets.
export function acquireMobileLock(directory: string) {
  const path = join(directory, ".ej-mobile-review.lock");
  const fd = openSync(path, "wx", 0o600);
  const created = fstatSync(fd);
  closeSync(fd);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const current = lstatSync(path);
    if (!current.isFile() || current.dev !== created.dev || current.ino !== created.ino) {
      throw new Error("Mobile review lock changed");
    }
    unlinkSync(path);
  };
}

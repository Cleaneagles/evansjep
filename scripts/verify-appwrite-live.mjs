// Opt-in, one-shot isolated acceptance runner. Never run in CI or against production.
// All diagnostics are fixed labels; no SDK errors, email addresses, tokens or cookies are logged.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { Account, AppwriteException, Client, Query, Storage, TablesDB, Users } from "node-appwrite";
import { chromium } from "@playwright/test";
import { ACCEPTANCE_ENDPOINT, ACCEPTANCE_PROJECT } from "../lib/appwrite/acceptance.ts";

const origin = "http://127.0.0.1:4184";
const auth = "/api/member/auth";
const profile = "/api/member/profile";
const db = "evans_jep_core";
const profiles = "member_profiles";
const publications = "publications";
const entitlements = "purchase_entitlements";
const bucketId = "publication_covers";
const names = [
  "Preflight",
  "Registration and login",
  "Unverified member denial",
  "Password policy",
  "Email verification",
  "Profile create and update",
  "Browser member navigation",
  "Cross-account profile isolation",
  "Privilege and entitlement write denial",
  "Catalogue and authorized fixture issuance",
  "Protected download and direct storage denial",
  "Entitlement revocation",
  "Logout and invalid-session rejection",
  "Password recovery and revocation",
  "Concurrent session limit",
  "Session expiration",
];
const results = new Map(names.map((name) => [name, "BLOCKED"]));
let current = "Preflight";
let server;
let browser;
const keys = [
  "APPWRITE_SESSION_KEY",
  "APPWRITE_PROFILE_KEY",
  "APPWRITE_CONTENT_READ_KEY",
  "APPWRITE_ACCEPTANCE_FIXTURE_KEY",
];
const { EJ_ACCEPTANCE_EMAIL_A: emailA, EJ_ACCEPTANCE_EMAIL_B: emailB } = process.env;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const supported =
  process.argv.includes("--run") &&
  process.env.EJ_APPWRITE_ACCEPTANCE === "true" &&
  process.env.EJ_ACCEPTANCE_EMAILS_CONTROLLED === "true" &&
  !process.env.CI &&
  !process.env.DEBUG &&
  !process.env.NODE_DEBUG &&
  !process.env.NODE_OPTIONS &&
  !process.env.VERCEL &&
  !process.env.VERCEL_ENV &&
  process.stdin.isTTY &&
  process.stdout.isTTY &&
  keys.every((key) => process.env[key]) &&
  new Set(keys.map((key) => process.env[key])).size === keys.length &&
  emailPattern.test(emailA ?? "") &&
  emailPattern.test(emailB ?? "") &&
  emailA.toLowerCase() !== emailB.toLowerCase();

function check(condition) {
  if (!condition) throw new Error("Acceptance assertion failed");
}
async function stage(name, fn) {
  current = name;
  await fn();
  results.set(name, "PASS");
  console.log(`PASS ${name}`);
}
function client() {
  return new Client().setEndpoint(ACCEPTANCE_ENDPOINT).setProject(ACCEPTANCE_PROJECT);
}
const password = () => `Ej!9-${randomBytes(24).toString("base64url")}`;
const runId = `ej004-${randomBytes(6).toString("hex")}`;
const fixtureId = (suffix) => `${runId}-${suffix}`;
const fixture = () => client().setKey(process.env.APPWRITE_ACCEPTANCE_FIXTURE_KEY);
const sessionClient = (session) => client().setSession(session);
const sessionFrom = (response) => {
  const header = response.headers
    .getSetCookie()
    .find((cookie) => cookie.startsWith("ej_review_session="));
  check(header?.includes("HttpOnly") && /SameSite=strict/iu.test(header));
  return decodeURIComponent(header.split(";")[0].slice("ej_review_session=".length));
};
async function request(path, status, data, session) {
  const headers = { ...(session ? { Cookie: `ej_review_session=${encodeURIComponent(session)}` } : {}) };
  if (data) Object.assign(headers, { Origin: origin, "Content-Type": "application/json" });
  const response = await fetch(origin + path, {
    method: data ? "POST" : "GET",
    headers,
    ...(data ? { body: JSON.stringify(data) } : {}),
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  check(response.status === status && response.headers.get("cache-control")?.includes("no-store"));
  return response;
}
async function login(email, pass) {
  return sessionFrom(await request(auth, 200, { action: "login", email, password: pass }));
}
async function denied(fn) {
  try {
    await fn();
  } catch (error) {
    // Rate limiting, provider errors, malformed input are NOT authorization evidence.
    check(error instanceof AppwriteException && [401, 403, 404].includes(error.code));
    return;
  }
  throw new Error("Unauthorized operation succeeded");
}
// Read a controlled mailbox link in memory without echoing or storing the link.
async function hiddenLink(label, expectedUser, flow) {
  process.stdout.write(
    `Paste the ${label} callback URL from the controlled mailbox (input hidden; Enter): `,
  );
  const input = process.stdin;
  input.setRawMode(true);
  input.resume();
  const value = await new Promise((resolve, reject) => {
    let buffer = "";
    function onData(chunk) {
      for (const char of chunk.toString()) {
        if (char === "\u0003") {
          cleanup();
          reject(new Error("Interrupted"));
          return;
        }
        if (char === "\r" || char === "\n") {
          cleanup();
          resolve(buffer);
          return;
        }
        if (char === "\u007f") buffer = buffer.slice(0, -1);
        else if (buffer.length < 4096) buffer += char;
      }
    }
    function cleanup() {
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
    }
    input.on("data", onData);
  });
  const callback = new URL(value);
  check(
    callback.origin === origin &&
      callback.pathname === "/account" &&
      callback.searchParams.get("flow") === flow &&
      callback.searchParams.get("userId") === expectedUser,
  );
  const secret = callback.searchParams.get("secret");
  check(secret && secret.length <= 512);
  return secret;
}
// Valid, tiny harmless PDF; contains no real publication or member information.
function syntheticPdf() {
  const stream = "BT /F1 12 Tf 36 600 Td (EJ-APPWRITE-004 SYNTHETIC TEST ONLY) Tj ET\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [i, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}

async function run() {
  if (!supported) {
    console.log(
      "BLOCKED: isolated target, four distinct scoped keys, two controlled unused email destinations, explicit mail approval and interactive terminal required. No provider calls made.",
    );
    process.exitCode = 2;
    return;
  }
  const users = new Users(fixture());
  const admin = new TablesDB(fixture());
  const files = new Storage(fixture());
  const guest = new TablesDB(client());
  let a, b, idA, idB;
  let passA = password();
  const passB = password();
  const rowA = { displayName: "EJ004 Synthetic A", bio: "Acceptance fixture only" };
  const rowB = { displayName: "EJ004 Synthetic B", bio: "Acceptance fixture only" };
  const pdf = syntheticPdf();
  const bookId = fixtureId("approved");
  const draftId = fixtureId("draft");
  const fileId = fixtureId("pdf");
  const grantId = fixtureId("grant");
  const own = (id) => ({ databaseId: db, tableId: profiles, rowId: id });
  const book = (id) => ({ databaseId: db, tableId: publications, rowId: id });
  const grant = { databaseId: db, tableId: entitlements, rowId: grantId };
  const download = (id) => `/api/member/download/${id}`;
  await stage("Preflight", async () => {
    // Fail closed if any non-synthetic users exist or either address is reused.
    const listed = await users.list({ queries: [Query.limit(100)] });
    check(listed.total <= 100 && listed.users.every((user) => user.name.startsWith("EJ004 Synthetic ")));
    check(
      listed.users.every(
        (user) => ![emailA.toLowerCase(), emailB.toLowerCase()].includes(user.email.toLowerCase()),
      ),
    );
    // Preflight all required tables without exposing any data.
    for (const tableId of [profiles, publications, entitlements]) {
      const rows = await admin.listRows({
        databaseId: db,
        tableId,
        queries: [Query.limit(100)],
        ttl: 0,
      });
      check(rows.total <= 100);
    }
    await files.listFiles({ bucketId, queries: [Query.limit(1)] });
    // No fixture issuer or mailbox credentials are inherited by the application.
    // Never submit credentials to a pre-existing local server.
    let occupied = false;
    try {
      await fetch(`${origin}/account`, { signal: AbortSignal.timeout(1500) });
      occupied = true;
    } catch {
      /* not serving */
    }
    check(!occupied);
    const childEnv = {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      NODE_EXTRA_CA_CERTS: process.env.NODE_EXTRA_CA_CERTS,
      EJ_MEMBER_REVIEW: "true",
      EJ_APPWRITE_ACCEPTANCE: "true",
      EJ_MEMBER_ORIGIN: origin,
      CONTACT_ENABLED: "false",
      NEXT_TELEMETRY_DISABLED: "1",
      APPWRITE_SESSION_KEY: process.env.APPWRITE_SESSION_KEY,
      APPWRITE_PROFILE_KEY: process.env.APPWRITE_PROFILE_KEY,
      APPWRITE_CONTENT_READ_KEY: process.env.APPWRITE_CONTENT_READ_KEY,
    };
    server = spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4184"],
      { env: childEnv, stdio: "ignore" },
    );
    let ready = false;
    for (let i = 0; i < 50; i++) {
      try {
        ready = (await fetch(`${origin}/account`)).ok;
      } catch {
        /* wait */
      }
      if (ready || server.exitCode !== null) break;
      await delay(200);
    }
    check(ready);
  });
  await stage("Registration and login", async () => {
    for (const [email, pass, name] of [
      [emailA, passA, rowA.displayName],
      [emailB, passB, rowB.displayName],
    ]) {
      await request(auth, 202, { action: "signup", email, password: pass, name });
    }
    a = await login(emailA, passA);
    b = await login(emailB, passB);
    const userA = await new Account(sessionClient(a)).get();
    const userB = await new Account(sessionClient(b)).get();
    idA = userA.$id;
    idB = userB.$id;
    check(idA !== idB && !userA.emailVerification && !userB.emailVerification);
  });
  await stage("Unverified member denial", async () => {
    await request(profile, 403, rowA, a);
    await request(download(bookId), 403, undefined, b);
    await request(profile, 403);
  });
  await stage("Password policy", async () => {
    // The app rejects short signup passwords without creating a third account.
    await request(auth, 400, {
      action: "signup",
      email: emailA,
      password: "short",
      name: rowA.displayName,
    });
    // Test the actual provider using an existing synthetic member password-change request.
    const account = new Account(sessionClient(a));
    let rejected = false;
    try {
      await account.updatePassword({ password: "Ej!8shortX", oldPassword: passA });
    } catch (error) {
      check(
        error instanceof AppwriteException &&
          error.code === 400 &&
          /password|argument/iu.test(error.type),
      );
      rejected = true;
    }
    check(rejected);
    rejected = false;
    try {
      await account.updatePassword({ password: "Password123!", oldPassword: passA });
    } catch (error) {
      check(
        error instanceof AppwriteException &&
          error.code === 400 &&
          /password_(pwned|dictionary|common)/iu.test(error.type),
      );
      rejected = true;
    }
    check(rejected);
  });
  await stage("Email verification", async () => {
    for (const [session, userId, label] of [
      [a, idA, "Member A verification"],
      [b, idB, "Member B verification"],
    ]) {
      await request(auth, 202, { action: "verify-request" }, session);
      const secret = await hiddenLink(label, userId, "verify");
      await request(auth, 200, { action: "verify-confirm", userId, secret });
      check((await new Account(sessionClient(session)).get()).emailVerification);
    }
  });
  await stage("Profile create and update", async () => {
    for (const [session, data] of [
      [a, rowA],
      [b, rowB],
    ]) {
      await request(profile, 200, data, session);
      await request(profile, 200, { ...data, bio: "Updated synthetic fixture" }, session);
      const result = await (await request(profile, 200, undefined, session)).json();
      check(result.displayName === data.displayName && result.bio === "Updated synthetic fixture");
    }
  });
  await stage("Browser member navigation", async () => {
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
    });
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/account`);
    await page.getByLabel("Email", { exact: true }).fill(emailA);
    await page.getByLabel("Password", { exact: true }).fill(passA);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("heading", { name: "Private profile" }).waitFor();
    check((await page.getByLabel("Display name").inputValue()) === rowA.displayName);
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await page.getByRole("heading", { name: "Sign in", exact: true }).waitFor();
    await context.close();
    await browser.close();
    browser = undefined;
  });
  await stage("Cross-account profile isolation", async () => {
    for (const [session, ownId, foreignId] of [
      [a, idA, idB],
      [b, idB, idA],
    ]) {
      const tables = new TablesDB(sessionClient(session));
      const record = await tables.getRow(own(ownId));
      check(record.user_id === ownId);
      await denied(() => tables.getRow(own(foreignId)));
      await denied(() => tables.updateRow({ ...own(foreignId), data: { bio: "Forbidden mutation" } }));
      await denied(() => tables.deleteRow(own(foreignId)));
      await denied(() => tables.updateRow({ ...own(ownId), data: { user_id: foreignId } }));
      const visible = await tables.listRows({ databaseId: db, tableId: profiles, ttl: 0 });
      check(visible.rows.every((row) => row.user_id === ownId));
    }
    await denied(() => guest.getRow(own(idA)));
    await request(profile, 400, { ...rowA, user_id: idB }, a);
    const stored = await admin.getRow(own(idB));
    check(stored.user_id === idB && stored.bio === "Updated synthetic fixture");
  });
  await stage("Privilege and entitlement write denial", async () => {
    await request(auth, 400, { action: "login", email: emailA, password: passA, role: "admin" });
    await request(profile, 400, { ...rowA, role: "admin" }, a);
    const account = new Account(sessionClient(a));
    await account.updatePrefs({ prefs: { role: "admin" } });
    const tables = new TablesDB(sessionClient(a));
    await denied(() =>
      tables.createRow({
        ...grant,
        data: { user_id: idA, publication_id: bookId, status: "active", source_reference: runId },
        permissions: [],
      }),
    );
    // Appwrite self-editable preferences never determine application roles.
    check((await new Account(sessionClient(a)).get()).labels.length === 0);
    await new Account(sessionClient(a)).updatePrefs({ prefs: {} });
  });
  await stage("Catalogue and authorized fixture issuance", async () => {
    await files.createFile({
      bucketId,
      fileId,
      file: new File([pdf], "synthetic.pdf", { type: "application/pdf" }),
      permissions: [],
    });
    for (const [id, status] of [
      [bookId, "approved"],
      [draftId, "draft"],
    ]) {
      await admin.createRow({
        ...book(id),
        data: {
          slug: id,
          title: "SYNTHETIC ACCEPTANCE FIXTURE — NOT A BOOK",
          summary: "Test only",
          status,
          format: "pdf",
          private_file_id: fileId,
        },
        permissions: [],
      });
    }
    await admin.createRow({
      ...grant,
      data: { user_id: idA, publication_id: bookId, status: "active", source_reference: runId },
      permissions: [],
    });
    await admin.createRow({
      databaseId: db,
      tableId: entitlements,
      rowId: fixtureId("draftgrant"),
      data: { user_id: idA, publication_id: draftId, status: "active", source_reference: runId },
      permissions: [],
    });
    const catalogue = (await (await request("/api/member/catalogue", 200)).json()).publications;
    check(catalogue.some((row) => row.id === bookId) && !catalogue.some((row) => row.id === draftId));
    check(
      catalogue.every(
        (row) =>
          !("private_file_id" in row) &&
          !("fileId" in row) &&
          Object.keys(row).every((key) => ["id", "slug", "title", "summary", "format"].includes(key)),
      ),
    );
    await denied(() => guest.getRow(book(bookId)));
    for (const s of [a, b]) {
      const tables = new TablesDB(sessionClient(s));
      await denied(() => tables.getRow(grant));
      await denied(() => tables.updateRow({ ...grant, data: { status: "active" } }));
      await denied(() => tables.deleteRow(grant));
    }
  });
  await stage("Protected download and direct storage denial", async () => {
    const response = await request(download(bookId), 200, undefined, a);
    check(
      response.headers.get("content-disposition")?.startsWith("attachment") &&
        Buffer.from(await response.arrayBuffer()).equals(pdf),
    );
    await request(download(bookId), 404, undefined, b);
    await request(download(bookId), 403);
    await request(download(draftId), 404, undefined, a);
    for (const s of [a, b, undefined]) {
      const storage = new Storage(s ? sessionClient(s) : client());
      await denied(() => storage.getFileDownload({ bucketId, fileId }));
      await denied(() => storage.getFileView({ bucketId, fileId }));
    }
    const direct = await fetch(
      `${ACCEPTANCE_ENDPOINT}/storage/buckets/${bucketId}/files/${fileId}/download?project=${ACCEPTANCE_PROJECT}`,
      { redirect: "manual" },
    );
    check([401, 403, 404].includes(direct.status));
  });
  await stage("Entitlement revocation", async () => {
    await admin.updateRow({ ...grant, data: { status: "revoked" } });
    await request(download(bookId), 404, undefined, a);
  });
  await stage("Logout and invalid-session rejection", async () => {
    await request(auth, 200, { action: "logout" }, b);
    await request(auth, 401, undefined, b);
    await request(download(bookId), 403, undefined, b);
    await request(profile, 403, undefined, "invalid-test-session");
    b = await login(emailB, passB);
  });
  await stage("Password recovery and revocation", async () => {
    await request(auth, 202, { action: "recovery-request", email: emailA });
    const secret = await hiddenLink("Member A recovery", idA, "recover");
    const changed = password();
    await request(auth, 200, { action: "recovery-confirm", userId: idA, secret, password: changed });
    await request(auth, 401, undefined, a);
    await request(auth, 400, { action: "login", email: emailA, password: passA });
    passA = changed;
    a = await login(emailA, passA);
  });
  await stage("Concurrent session limit", async () => {
    const existing = new Account(sessionClient(a));
    await existing.deleteSessions();
    let oldest;
    for (let i = 0; i < 6; i++) {
      a = await login(emailA, passA);
      if (i === 0) oldest = a;
      await delay(1100);
    }
    // Appwrite's documented behavior is to evict the oldest session.
    const sessions = await new Account(sessionClient(a)).listSessions();
    check(sessions.total === 5);
    await request(auth, 401, undefined, oldest);
    await new Account(sessionClient(a)).deleteSessions();
  });
  await stage("Session expiration", async () => {
    // Short-lived session uses supported per-session duration; do not change project policy.
    const account = new Account(client().setKey(process.env.APPWRITE_SESSION_KEY));
    const session = await account.createEmailPasswordSession({
      email: emailA,
      password: passA,
      duration: 60,
    });
    check(session.secret && Date.parse(session.expire) <= Date.now() + 65000);
    await request(auth, 200, undefined, session.secret);
    await delay(Math.max(1000, Date.parse(session.expire) - Date.now() + 3000));
    await request(auth, 401, undefined, session.secret);
    await request(download(bookId), 403, undefined, session.secret);
    await request(auth, 200, { action: "logout" }, b);
  });
}

try {
  await run();
} catch {
  results.set(current, "FAIL");
  console.error(
    `FAIL ${current}; subsequent gates remain BLOCKED. Inspect securely, without exposing provider error payloads.`,
  );
  process.exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => undefined);
  if (server) server.kill("SIGTERM");
  for (const [name, result] of results) console.log(`${result} | ${name}`);
  // No resource deletion: synthetic fixtures remain available for audit. Session revocations only.
}

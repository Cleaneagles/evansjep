// Opt-in, one-shot isolated acceptance runner. Never run in CI or against production.
// All diagnostics are fixed labels; no SDK errors, email addresses, tokens or cookies are logged.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { Account, AppwriteException, Client, Query, Storage, TablesDB, Users } from "node-appwrite";
import { chromium } from "@playwright/test";
import { ACCEPTANCE_ENDPOINT, ACCEPTANCE_PROJECT } from "../lib/appwrite/acceptance.ts";

import { resolveDeploymentContext } from "../lib/deployment-context.js";

const origin = "http://127.0.0.1:4184";
const auth = "/api/member/auth";
const profile = "/api/member/profile";
const db = "evans_jep_core";
const profiles = "member_profiles";
const publications = "publications";
const entitlements = "purchase_entitlements";
const bucketId = "publication_covers";
const platform = process.argv.includes("--platform");
const platformGates = [
  "Account-owned library and direct isolation",
  "Independent editorial and moderation controls",
  "Private inquiry correspondence and audit",
  "Complimentary grant issue and revocation",
  "Owner data export and direct isolation",
];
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
  ...(platform ? platformGates : []),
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
  ...(platform
    ? [
        "APPWRITE_LIBRARY_KEY",
        "APPWRITE_EDITORIAL_KEY",
        "APPWRITE_WORKSPACE_KEY",
        "APPWRITE_COMPLIMENTARY_KEY",
        "APPWRITE_ACCEPTANCE_ROLE_KEY",
      ]
    : []),
];
const { EJ_ACCEPTANCE_EMAIL_A: emailA, EJ_ACCEPTANCE_EMAIL_B: emailB } = process.env;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const supported =
  process.argv.includes("--run") &&
  (!platform || process.env.EJ_PLATFORM_ACCEPTANCE === "true") &&
  process.env.EJ_APPWRITE_ACCEPTANCE === "true" &&
  process.env.EJ_ACCEPTANCE_EMAILS_CONTROLLED === "true" &&
  !process.env.CI &&
  !process.env.DEBUG &&
  !process.env.NODE_DEBUG &&
  !process.env.NODE_OPTIONS &&
  resolveDeploymentContext(process.env) === "local-review" &&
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
      platform
        ? "BLOCKED: isolated platform target, nine distinct scoped keys, explicit platform and controlled-mail approval, two controlled unused email destinations and interactive terminal required. No provider calls made."
        : "BLOCKED: isolated target, four distinct scoped keys, two controlled unused email destinations, explicit mail approval and interactive terminal required. No provider calls made.",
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
    for (const tableId of [
      profiles,
      publications,
      entitlements,
      ...(platform
        ? [
            "member_collections",
            "editorial_revisions",
            "forum_records",
            "collaboration_inquiries",
            "workspace_rate",
            "inquiry_messages",
            "workspace_audit",
          ]
        : []),
    ]) {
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
      EJ_LOCAL_REVIEW: "true",
      EJ_MEMBER_REVIEW: "true",
      EJ_APPWRITE_ACCEPTANCE: "true",
      EJ_MEMBER_ORIGIN: origin,
      CONTACT_ENABLED: "false",
      NEXT_TELEMETRY_DISABLED: "1",
      APPWRITE_SESSION_KEY: process.env.APPWRITE_SESSION_KEY,
      APPWRITE_PROFILE_KEY: process.env.APPWRITE_PROFILE_KEY,
      APPWRITE_CONTENT_READ_KEY: process.env.APPWRITE_CONTENT_READ_KEY,
      ...(platform
        ? {
            EJ_LIBRARY_REVIEW: "true",
            EJ_MEMBER_EXPORT_REVIEW: "true",
            EJ_EDITORIAL_REVIEW: "true",
            EJ_WORKSPACE_REVIEW: "true",
            EJ_COMPLIMENTARY_REVIEW: "true",
            APPWRITE_LIBRARY_KEY: process.env.APPWRITE_LIBRARY_KEY,
            APPWRITE_EDITORIAL_KEY: process.env.APPWRITE_EDITORIAL_KEY,
            APPWRITE_WORKSPACE_KEY: process.env.APPWRITE_WORKSPACE_KEY,
            APPWRITE_COMPLIMENTARY_KEY: process.env.APPWRITE_COMPLIMENTARY_KEY,
          }
        : {}),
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
    if (platform) await request("/api/member/data-export", 403, { action: "export", consent: true }, b);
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
  if (platform) {
    const library = "/api/member/collection",
      editorial = "/api/member/editorial",
      workspace = "/api/member/workspace",
      complimentary = "/api/member/complimentary";
    const read = async (path, session) => (await request(path, 200, undefined, session)).json();
    const send = async (path, status, data, session) =>
      (await request(path, status, data, session)).json();
    const roleOperator = new Users(client().setKey(process.env.APPWRITE_ACCEPTANCE_ROLE_KEY));
    const cleanup = [];
    try {
      await stage("Account-owned library and direct isolation", async () => {
        await request(library, 403);
        await request(editorial, 403, undefined, a);
        await request(library + "?view=closures", 403, undefined, a);
        const a0 = await read(library, a);
        const saved = await send(
          library,
          200,
          {
            action: "import",
            expected: a0.version,
            consent: true,
            items: [
              { id: "engineering:software", progress: 20 },
              { id: "engineering:software", progress: 70 },
            ],
          },
          a,
        );
        check(saved.items.length === 1 && saved.items[0].progress === 70);
        check((await read(library, b)).items.length === 0);
        await request(
          library,
          400,
          { action: "remove", expected: saved.version, id: "engineering:software", owner: idB },
          a,
        );
        await request(
          library,
          409,
          { action: "remove", expected: a0.version, id: "engineering:software" },
          a,
        );
        for (const session of [a, b, undefined]) {
          const t = new TablesDB(session ? sessionClient(session) : client());
          await denied(() => t.getRow({ databaseId: db, tableId: "member_collections", rowId: idA }));
          await denied(() =>
            t.updateRow({
              databaseId: db,
              tableId: "member_collections",
              rowId: idA,
              data: { owner: idB },
            }),
          );
          await denied(() => t.deleteRow({ databaseId: db, tableId: "member_collections", rowId: idA }));
        }
        const cleared = await send(
          library,
          200,
          { action: "erase", expected: saved.version, confirm: "ERASE LIBRARY" },
          a,
        );
        check(cleared.version === null && cleared.items.length === 0);
      });
      await stage("Independent editorial and moderation controls", async () => {
        // Only accounts created and verified by this exact run receive temporary labels.
        for (const [userId, name, labels] of [
          [idA, rowA.displayName, ["ej-editor"]],
          [idB, rowB.displayName, ["ej-admin"]],
        ]) {
          const u = await users.get({ userId });
          check(u.name === name && u.emailVerification && u.labels.length === 0);
          cleanup.push(userId);
          await roleOperator.updateLabels({ userId, labels });
        }
        const slug = fixtureId("editorial"),
          document = {
            kind: "essay",
            title: "Synthetic acceptance record",
            summary: "Test only",
            author: "Synthetic editorial team",
            attribution: "editorial",
            body: "Harmless synthetic acceptance text.",
            references: [],
            related: [],
            topics: [],
            scripture: [],
            classification: "instructional",
          };
        const draft = await send(editorial, 201, { action: "create", slug, document }, a);
        check(draft.record.status === "draft");
        await request(`/editorial-library/${slug}`, 404);
        check(!(await (await request("/thinking", 200)).text()).includes(slug));
        await send(editorial, 201, { action: "submit", slug, revision: 1 }, a);
        await request(
          editorial,
          403,
          { action: "approve", slug, revision: 2, reviewed: true, evidence: "Synthetic approval" },
          a,
        );
        await send(
          editorial,
          201,
          { action: "approve", slug, revision: 2, reviewed: true, evidence: "Synthetic approval" },
          b,
        );
        await send(editorial, 201, { action: "publish", slug, revision: 3 }, b);
        check(
          (await (await request(`/editorial-library/${slug}`, 200)).text()).includes(
            "Harmless synthetic acceptance text.",
          ),
        );
        check((await (await request("/thinking", 200)).text()).includes(slug));
        await send(editorial, 201, { action: "archive", slug, revision: 4 }, b);
        await request(`/editorial-library/${slug}`, 404);
        check(!(await (await request("/thinking", 200)).text()).includes(slug));
        const history = await read(editorial + "?slug=" + slug, b);
        check(history.history.length === 5);
        const thread = await send(
          workspace,
          201,
          {
            action: "thread",
            topic: "engineering",
            title: "Synthetic acceptance discussion",
            body: "Harmless synthetic thread.",
          },
          a,
        );
        await request(workspace, 403, { action: "moderate", id: thread.id, decision: "published" }, a);
        await send(workspace, 201, { action: "moderate", id: thread.id, decision: "published" }, b);
        const view = await read(workspace + "?view=forum&category=engineering", b);
        check(view.threads.some((r) => r.id === thread.id));
        const parent = await send(
          workspace,
          201,
          { action: "reply", threadId: thread.id, body: "Synthetic parent reply." },
          a,
        );
        await send(workspace, 201, { action: "moderate", id: parent.id, decision: "published" }, b);
        const child = await send(
          workspace,
          201,
          { action: "reply", threadId: thread.id, parentId: parent.id, body: "Synthetic nested reply." },
          b,
        );
        await send(workspace, 201, { action: "moderate", id: parent.id, decision: "hidden" }, b);
        await request(
          workspace,
          404,
          {
            action: "reply",
            threadId: thread.id,
            parentId: child.id,
            body: "Unreachable synthetic reply.",
          },
          a,
        );
        await send(workspace, 201, { action: "moderate", id: thread.id, decision: "hidden" }, b);
        check(
          !(await read(workspace + "?view=forum&category=engineering", a)).threads.some(
            (r) => r.id === thread.id,
          ),
        );
      });
      await stage("Private inquiry correspondence and audit", async () => {
        const inquiry = await send(
          workspace,
          201,
          {
            action: "inquiry",
            pathway: "research",
            title: "Synthetic acceptance inquiry",
            body: "Harmless synthetic inquiry.",
            consent: true,
          },
          a,
        );
        await send(
          workspace,
          201,
          { action: "inquiry-review", id: inquiry.id, decision: "reviewing" },
          b,
        );
        await send(
          workspace,
          201,
          { action: "correspond", id: inquiry.id, body: "Synthetic reviewer message." },
          b,
        );
        check((await read(workspace + "?view=conversation&id=" + inquiry.id, a)).messages.length === 1);
        await request(workspace + "?view=audit", 403, undefined, a);
        check(
          (await read(workspace + "?view=audit", b)).events.some(
            (e) => e.resourceId === inquiry.id && e.operation === "correspond" && !("body" in e),
          ),
        );
        await send(workspace, 201, { action: "inquiry-review", id: inquiry.id, decision: "closed" }, b);
      });
      await stage("Complimentary grant issue and revocation", async () => {
        // Original grant for A is revoked; use an approved second edition record for independent grant.
        const newBook = fixtureId("complimentary");
        await admin.createRow({
          databaseId: db,
          tableId: publications,
          rowId: newBook,
          data: {
            slug: newBook,
            title: "SYNTHETIC ACCEPTANCE FIXTURE",
            summary: "Test only",
            status: "approved",
            format: "pdf",
            private_file_id: fileId,
          },
          permissions: [],
        });
        await request(complimentary, 403, { action: "issue", memberId: idA, publicationId: newBook }, a);
        await send(complimentary, 200, { action: "issue", memberId: idA, publicationId: newBook }, b);
        check(
          Buffer.from(await (await request(download(newBook), 200, undefined, a)).arrayBuffer()).equals(
            pdf,
          ),
        );
        await request(download(newBook), 404, undefined, b);
        await send(complimentary, 200, { action: "revoke", memberId: idA, publicationId: newBook }, b);
        await request(download(newBook), 404, undefined, a);
      });
      await stage("Owner data export and direct isolation", async () => {
        const path = "/api/member/data-export";
        const consent = { action: "export", consent: true };
        await request(path, 403, consent);
        await request(path, 400, { ...consent, owner: idB }, a);
        await request(path, 400, { ...consent, consent: false }, a);
        const exportedA = await send(path, 200, consent, a);
        const exportedBAt = Date.now();
        const exportedB = await send(path, 200, consent, b);
        check(exportedA.account.id === idA && exportedB.account.id === idB);
        check(
          exportedA.profile.displayName === rowA.displayName &&
            exportedB.profile.displayName === rowB.displayName,
        );
        check(exportedA.inquiries.some((x) => x.title === "Synthetic acceptance inquiry"));
        check(exportedA.correspondence.some((x) => x.body === "Synthetic reviewer message."));
        check(
          exportedA.publicationAccess.some((x) => x.publicationId === bookId && x.status === "revoked"),
        );
        check(!exportedB.inquiries.some((x) => x.title === "Synthetic acceptance inquiry"));
        check(!exportedB.correspondence.some((x) => x.body === "Synthetic reviewer message."));
        check(!exportedB.publicationAccess.some((x) => x.publicationId === bookId));
        check(!JSON.stringify(exportedA).includes(idB) && !JSON.stringify(exportedA).includes(fileId));
        if (Math.floor(exportedBAt / 60000) === Math.floor((Date.now() + 2000) / 60000))
          await request(path, 429, consent, b);
      });
    } finally {
      for (const userId of cleanup) {
        try {
          await roleOperator.updateLabels({ userId, labels: [] });
        } catch {
          console.error("BLOCKED: synthetic label cleanup requires authorized operator review.");
          process.exitCode = 1;
        }
      }
    }
  }
  await stage("Logout and invalid-session rejection", async () => {
    await request(auth, 200, { action: "logout" }, b);
    await request(auth, 401, undefined, b);
    await request(download(bookId), 403, undefined, b);
    if (platform) await request("/api/member/data-export", 403, { action: "export", consent: true }, b);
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

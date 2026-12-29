import "server-only";
import { Account, Client, ID, Permission, Query, Role, Storage, TablesDB, Teams, Users } from "node-appwrite";
import { cookies } from "next/headers";
import { resolveCommercialIdentity } from "../commercial-identity";
import { commercialJournalConfig } from "../commercial-access";
import { acceptanceTarget } from "./acceptance";
import { assertAppwriteConfigured } from "./config";
import { isVerifiedMember, reviewOrigin, type VerifiedIdentity } from "./policy";

export const SESSION_COOKIE = "ej_review_session";
export const SESSION_SECONDS = 604800;

export function configuredOrigin() {
  return reviewOrigin(process.env);
}

function baseClient() {
  assertAppwriteConfigured();
  const target = acceptanceTarget(process.env);
  if (!target) throw new Error("Isolated member acceptance not configured");
  return new Client().setEndpoint(target.endpoint).setProject(target.projectId);
}

export function publicAccount() {
  return new Account(baseClient());
}

export function loginAccount() {
  const key = process.env.APPWRITE_SESSION_KEY;
  if (!key) throw new Error("Member review not configured");
  return new Account(baseClient().setKey(key));
}

// Separate read-only key; never reuse the session writer as a directory credential.
export function otpDirectoryUser(userId: string) {
  const key = process.env.APPWRITE_OTP_DIRECTORY_READ_KEY?.trim();
  if (!key || key === process.env.APPWRITE_SESSION_KEY?.trim()) throw new Error("OTP directory unavailable");
  return new Users(baseClient().setKey(key)).get({ userId });
}

export function revokeOtpSession(secret: string) {
  return new Account(baseClient().setSession(secret)).deleteSession({ sessionId: "current" });
}

export function dataClient() {
  const key = process.env.APPWRITE_CONTENT_READ_KEY;
  if (!key) throw new Error("Content review not configured");
  const client = baseClient().setKey(key);
  return { tables: new TablesDB(client), storage: new Storage(client) };
}

export function workspaceClient() {
  const key = process.env.APPWRITE_WORKSPACE_KEY;
  if (process.env.EJ_WORKSPACE_REVIEW !== "true" || !key || !configuredOrigin())
    throw new Error("Workspace review not configured");
  return new TablesDB(baseClient().setKey(key));
}

export function workspaceAvailable() {
  return Boolean(
    configuredOrigin() &&
      acceptanceTarget(process.env) &&
      process.env.EJ_WORKSPACE_REVIEW === "true" &&
      process.env.APPWRITE_WORKSPACE_KEY,
  );
}

export function complimentaryAvailable() {
  return Boolean(
    workspaceAvailable() &&
      process.env.EJ_COMPLIMENTARY_REVIEW === "true" &&
      process.env.APPWRITE_COMPLIMENTARY_KEY,
  );
}

export function complimentaryClient() {
  if (!complimentaryAvailable()) throw new Error("Complimentary review unavailable");
  const key = process.env.APPWRITE_COMPLIMENTARY_KEY;
  if (!key) throw new Error("Missing scoped service key");
  const client = baseClient().setKey(key);
  return { tables: new TablesDB(client), users: new Users(client) };
}

export function editorialAvailable() {
  return Boolean(
    configuredOrigin() &&
      acceptanceTarget(process.env) &&
      process.env.EJ_EDITORIAL_REVIEW === "true" &&
      process.env.APPWRITE_EDITORIAL_KEY,
  );
}
export function libraryAvailable() {
  return Boolean(
    configuredOrigin() &&
      acceptanceTarget(process.env) &&
      process.env.EJ_LIBRARY_REVIEW === "true" &&
      process.env.APPWRITE_LIBRARY_KEY,
  );
}
export function editorialClient() {
  if (!editorialAvailable()) throw new Error("Editorial review unavailable");
  const key = process.env.APPWRITE_EDITORIAL_KEY;
  if (!key) throw Error("Editorial key unavailable");
  return new TablesDB(baseClient().setKey(key));
}
export function libraryClient() {
  if (!libraryAvailable()) throw new Error("Library review unavailable");
  const key = process.env.APPWRITE_LIBRARY_KEY;
  if (!key) throw Error("Library key unavailable");
  return new TablesDB(baseClient().setKey(key));
}
export function commercialClient() {
  const key = process.env.APPWRITE_COMMERCIAL_KEY;
  if (!key || !commercialJournalConfig(process.env)) throw new Error("Commercial journal unavailable");
  return new TablesDB(baseClient().setKey(key));
}
export function memberExportAvailable() {
  return Boolean(
    process.env.EJ_MEMBER_EXPORT_REVIEW === "true" &&
      libraryAvailable() &&
      workspaceAvailable() &&
      process.env.APPWRITE_PROFILE_KEY &&
      process.env.APPWRITE_CONTENT_READ_KEY,
  );
}
export function profileClient() {
  const key = process.env.APPWRITE_PROFILE_KEY;
  if (!key) throw new Error("Profile review not configured");
  return new TablesDB(baseClient().setKey(key));
}

export async function sessionAccount() {
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  return session ? new Account(baseClient().setSession(session)) : null;
}

export async function currentCommercialIdentity() {
  const secret = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!secret) return null;
  const client = baseClient().setSession(secret);
  const account = new Account(client);
  const teams = new Teams(client);
  return resolveCommercialIdentity(process.env, {
    user: () => account.get(),
    session: () => account.getSession({ sessionId: "current" }),
    membership: input => teams.getMembership(input),
  });
}

export async function currentMember() {
  const account = await sessionAccount();
  if (!account) return null;
  const user = await account.get();
  return user.status && user.$id ? user : null;
}

export async function storeSession(secret: string, expiry: string) {
  const seconds = Math.min(SESSION_SECONDS, Math.floor((Date.parse(expiry) - Date.now()) / 1000));
  if (!secret || !Number.isFinite(seconds) || seconds <= 0) throw new Error("Invalid session");
  // Only loopback HTTP is permitted in this review package; hosted HTTPS is not yet enabled.
  (await cookies()).set(SESSION_COOKIE, secret, {
    httpOnly: true,
    secure: false,
    sameSite: "strict",
    path: "/",
    maxAge: seconds,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export function ownProfilePermissions(user: VerifiedIdentity) {
  if (!isVerifiedMember(user)) throw new Error("Verified member required");
  // No client update or create grants; all mutations are server mediated.
  return [Permission.read(Role.user(user.$id, "verified"))];
}

export { ID, Query };

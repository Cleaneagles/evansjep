import { AppwriteException } from "node-appwrite";
import { APPWRITE } from "@/lib/appwrite/config";
import { gate, readJson, reply } from "@/lib/appwrite/http";
import { profileInput } from "@/lib/appwrite/input";
import { isVerifiedMember } from "@/lib/appwrite/policy";
import { currentMember, ownProfilePermissions, profileClient } from "@/lib/appwrite/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const databaseId = APPWRITE.databaseId;
const tableId = APPWRITE.tables.memberProfiles;

export async function GET(request: Request) {
  const denied = gate(request);
  if (denied) return denied;
  const user = await currentMember().catch(() => null);
  if (!isVerifiedMember(user)) return reply({ error: "Verified member required." }, 403);
  try {
    const row = await profileClient().getRow({ databaseId, tableId, rowId: user.$id });
    if (row.user_id !== user.$id) return reply({ error: "Profile unavailable." }, 403);
    return reply({ displayName: row.display_name, bio: row.bio ?? "" });
  } catch {
    return reply({ error: "Profile unavailable." }, 404);
  }
}

export async function POST(request: Request) {
  const denied = gate(request, true);
  if (denied) return denied;
  const user = await currentMember().catch(() => null);
  if (!isVerifiedMember(user)) return reply({ error: "Verified member required." }, 403);
  const input = profileInput.safeParse(await readJson(request).catch(() => null));
  if (!input.success) return reply({ error: "Invalid profile." }, 400);
  try {
    // Server-derived ID; no client-provided owner, permissions, or role.
    const tables = profileClient();
    const data = {
      user_id: user.$id,
      display_name: input.data.displayName,
      bio: input.data.bio,
      visibility: "private",
    };
    const existing = await tables
      .getRow({ databaseId, tableId, rowId: user.$id })
      .catch((error: unknown) => {
        if (error instanceof AppwriteException && error.code === 404) return null;
        throw error;
      });
    const permissions = ownProfilePermissions(user);
    if (existing) {
      if (existing.user_id !== user.$id) return reply({ error: "Profile unavailable." }, 403);
      await tables.updateRow({ databaseId, tableId, rowId: user.$id, data, permissions });
    } else {
      await tables.createRow({ databaseId, tableId, rowId: user.$id, data, permissions });
    }
    return reply({ displayName: data.display_name, bio: data.bio });
  } catch {
    return reply({ error: "Profile could not be saved." }, 503);
  }
}

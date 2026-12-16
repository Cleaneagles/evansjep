import { z } from "zod";
import { validId, isVerifiedMember, type VerifiedIdentity } from "./appwrite/policy.ts";
import type { Actor } from "./workspace.ts";
const id = z.string().refine(validId);
export const complimentaryCommand = z
  .object({ action: z.enum(["issue", "revoke"]), memberId: id, publicationId: id })
  .strict();
export type ComplimentaryCommand = z.infer<typeof complimentaryCommand>;
export function canAdministerComplimentary(actor: Actor, command: ComplimentaryCommand) {
  return (
    actor.verified &&
    validId(actor.id) &&
    actor.labels.includes("ej-admin") &&
    actor.id !== command.memberId
  );
}
export function eligibleComplimentary(
  target: VerifiedIdentity | null,
  publication: { $id: string; status: string; format: string; private_file_id?: string | null } | null,
  command: ComplimentaryCommand,
) {
  return (
    isVerifiedMember(target) &&
    target.$id === command.memberId &&
    publication?.$id === command.publicationId &&
    publication.status === "approved" &&
    ["pdf", "epub"].includes(publication.format) &&
    validId(publication.private_file_id)
  );
}
export function mayRevokeComplimentary(
  row: { user_id: string; publication_id: string; status: string; source_reference: string },
  command: ComplimentaryCommand,
) {
  return (
    row.user_id === command.memberId &&
    row.publication_id === command.publicationId &&
    row.status === "active" &&
    row.source_reference.startsWith("complimentary:")
  );
}

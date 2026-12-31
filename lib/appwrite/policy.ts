// No provider credentials or network access in this pure policy module.
import { isLocalReview } from "../deployment-context.js";

export function localOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "http:" ||
      !["localhost", "127.0.0.1"].includes(url.hostname) ||
      value !== url.origin
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function reviewOrigin(env: NodeJS.ProcessEnv, buildContext?: string): string | null {
  // Local-only development package. A separate reviewed change is required for hosted activation.
  if (env.EJ_MEMBER_REVIEW !== "true" || !isLocalReview(env, buildContext)) return null;
  return localOrigin(env.EJ_MEMBER_ORIGIN);
}

export function sameOrigin(origin: string | null, expected: string, fetchSite: string | null) {
  return origin === expected && (fetchSite === null || fetchSite === "same-origin");
}

export const validId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/u.test(value);

export type VerifiedIdentity = { $id: string; emailVerification: boolean; status: boolean };
export function isVerifiedMember(user: VerifiedIdentity | null): user is VerifiedIdentity {
  return !!user && validId(user.$id) && user.emailVerification === true && user.status === true;
}

export type Entitlement = { user_id: string; publication_id: string; status: string };
export type Publication = {
  $id: string;
  status: string;
  format: string;
  private_file_id?: string | null;
};
export function authorizedFile(
  user: VerifiedIdentity | null,
  requestedId: string,
  entitlement: Entitlement | null,
  publication: Publication | null,
): string | null {
  if (!isVerifiedMember(user) || !validId(requestedId) || !entitlement || !publication) return null;
  if (
    entitlement.user_id !== user.$id ||
    entitlement.publication_id !== requestedId ||
    entitlement.status !== "active" ||
    publication.$id !== requestedId ||
    publication.status !== "approved" ||
    !["pdf", "epub"].includes(publication.format) ||
    !validId(publication.private_file_id)
  )
    return null;
  return publication.private_file_id;
}

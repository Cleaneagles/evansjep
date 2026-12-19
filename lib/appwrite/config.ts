/** Evans Jep Appwrite identifiers. This module contains no credentials. */
export const APPWRITE = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? "https://nyc.cloud.appwrite.io/v1",
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? "6b227c8b00256d8a12d4",
  databaseId: "evans_jep_core",
  tables: {
    memberProfiles: "member_profiles",
    publications: "publications",
    purchaseEntitlements: "purchase_entitlements",
  },
  // Historical resource identifier: this is now the protected publications bucket.
  protectedBooksBucketId: "publication_covers",
} as const;

/** Do not authorize purchases, role changes or private downloads in browser code. */
export function assertAppwriteConfigured(): void {
  if (
    APPWRITE.endpoint !== "https://nyc.cloud.appwrite.io/v1" ||
    APPWRITE.projectId !== "6b227c8b00256d8a12d4"
  ) {
    throw new Error("Unexpected Appwrite project or endpoint");
  }
}

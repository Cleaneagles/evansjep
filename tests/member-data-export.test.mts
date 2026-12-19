import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildMemberExport,
  exportConsent,
  type MemberExportSources,
} from "../lib/member-data-export.ts";
const actor = { id: "a", verified: true, labels: [] };
const at = "2026-12-16T12:00:00.000Z";
function fixture(): MemberExportSources {
  return {
    identity: { owner: "a", name: "Synthetic A", email: "a@example.invalid", verified: true },
    profile: { owner: "a", displayName: "Synthetic A", bio: "Test profile" },
    library: {
      owner: "a",
      version: null,
      items: [],
      preferences: { textSize: "standard", readingMode: "system" },
      closureRequestedAt: null,
      unavailableCount: 0,
    },
    forum: [
      {
        id: "thread",
        owner: "a",
        kind: "thread",
        topic: "engineering",
        title: "Synthetic thread",
        body: "Only owner text",
        status: "hidden",
      },
    ],
    inquiries: [
      {
        id: "inquiry",
        owner: "a",
        pathway: "research",
        title: "Synthetic inquiry",
        body: "Private inquiry",
        status: "closed",
      },
    ],
    messages: [
      {
        id: "message",
        owner: "a",
        inquiryId: "inquiry",
        direction: "reviewer",
        body: "Visible correspondence",
        at,
      },
    ],
    grants: [
      {
        id: "grant",
        owner: "a",
        publicationId: "book",
        status: "revoked",
        createdAt: at,
        updatedAt: at,
      },
    ],
  };
}
test("scoped account export projects own history and rejects injected ownership or unverified access", () => {
  const value = buildMemberExport(actor, fixture(), new Date(at));
  assert.equal(value.account.id, "a");
  assert.equal(value.community[0].status, "hidden");
  assert.equal(value.publicationAccess[0].status, "revoked");
  assert.equal(value.correspondence[0].body, "Visible correspondence");
  assert.ok(!("owner" in value.community[0]));
  assert.ok(!("version" in value.library));
  assert.equal(exportConsent.safeParse({ action: "export", consent: true, owner: "b" }).success, false);
  assert.equal(exportConsent.safeParse({ action: "export", consent: false }).success, false);
  assert.throws(
    () => buildMemberExport({ ...actor, id: "b", labels: ["ej-admin"] }, fixture()),
    /integrity/,
  );
  assert.throws(() => buildMemberExport({ ...actor, verified: false }, fixture()), /Verified/);
});
test("export refuses mixed owner rows, unlinked messages and unexpected credential fields", () => {
  for (const key of ["forum", "inquiries", "messages", "grants"] as const) {
    const s = fixture();
    s[key][0].owner = "b";
    assert.throws(() => buildMemberExport(actor, s), /integrity/);
  }
  const s = fixture();
  s.messages[0].inquiryId = "other-inquiry";
  assert.throws(() => buildMemberExport(actor, s), /integrity/);
  const bad = fixture();
  Object.assign(bad.identity, { sessionSecret: "synthetic-unexpected-field" });
  assert.throws(() => buildMemberExport(actor, bad));
});

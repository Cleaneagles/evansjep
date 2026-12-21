import { test } from "node:test";
import assert from "node:assert/strict";
import {
  complimentaryCommand,
  canAdministerComplimentary,
  eligibleComplimentary,
  mayRevokeComplimentary,
} from "../lib/complimentary.ts";
test("complimentary grants require independently authorized editor, eligible target and approved protected edition; never revoke other grants", () => {
  const command = complimentaryCommand.parse({
    action: "issue",
    memberId: "member-b",
    publicationId: "edition",
  });
  const admin = { id: "admin", verified: true, labels: ["ej-admin"] };
  assert.equal(canAdministerComplimentary(admin, command), true);
  assert.equal(
    canAdministerComplimentary({ id: "member-a", verified: true, labels: [] }, command),
    false,
  );
  assert.equal(canAdministerComplimentary({ ...admin, id: "member-b" }, command), false);
  assert.equal(complimentaryCommand.safeParse({ ...command, amount: 0 }).success, false);
  const target = { $id: "member-b", emailVerification: true, status: true };
  const publication = { $id: "edition", status: "approved", format: "epub", private_file_id: "file" };
  assert.equal(eligibleComplimentary(target, publication, command), true);
  assert.equal(
    eligibleComplimentary({ ...target, emailVerification: false }, publication, command),
    false,
  );
  assert.equal(eligibleComplimentary(target, { ...publication, status: "draft" }, command), false);
  const grant = {
    user_id: "member-b",
    publication_id: "edition",
    status: "active",
    source_reference: "complimentary:admin:reference",
  };
  assert.equal(mayRevokeComplimentary(grant, command), true);
  assert.equal(
    mayRevokeComplimentary({ ...grant, source_reference: "payment:synthetic" }, command),
    false,
  );
});

import assert from "node:assert/strict";
import test from "node:test";
import { buildLaunchEnquiry, decodeLaunchDraft, encodeLaunchDraft, findLaunchPackage, launchDossier, launchPackages, newLaunchDraft, parseLaunchDraft, readinessItems } from "../lib/launch-packages.ts";
import { buildTextArchive } from "../lib/zip-archive.ts";

function complete() {
  return { ...newLaunchDraft(), packageId: "commerce", project: "Market & Co.", outcome: "Create a responsive catalogue and reliable order workflow.", context: "Existing product list; ready for scope discussion.", budget: "NGN 100,000", timing: "month", acknowledged: true };
}

test("packages combine real existing independent resources without payment claims", () => {
  assert.deepEqual(launchPackages.map(p => [p.id, p.deliverables.length]), [["blueprint", 2], ["presence", 4], ["commerce", 5]]);
  assert.deepEqual(new Set(launchPackages.flatMap(p => p.deliverables.map(d => d.href))), new Set(["/templates", "/products/business-launch-kit", "/products/brand-identity-kit", "/products/commerce-launch-kit", "/products/marketing-launch-kit"]));
  assert.match(findLaunchPackage("commerce")?.exclusions || "", /No live payment processing/);
  assert.equal(findLaunchPackage("unknown"), undefined);
});

test("blank or incomplete enquiry cannot generate a mail action or dossier", () => {
  const result = buildLaunchEnquiry(newLaunchDraft());
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.errors.length, 3);
  assert.throws(() => launchDossier(newLaunchDraft()));
  assert.equal(buildLaunchEnquiry({ ...complete(), acknowledged: false }).ok, false);
  assert.equal(buildLaunchEnquiry({ ...complete(), packageId: "invalid" }).ok, false);
});

test("enquiry is explicit, encoded safely and uses the official email only", () => {
  const draft = { ...complete(), project: "Market & Co. #1? 新", context: "Use an example & compare scope." };
  const result = buildLaunchEnquiry(draft);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const url = new URL(result.emailHref);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "hello@evansjep.com");
  assert.equal(url.searchParams.get("subject"), "Launch package enquiry — Commerce Launch");
  assert.equal(url.searchParams.get("body"), result.message);
  assert.equal(url.searchParams.has("bcc"), false);
  assert.match(result.message, /Budget indication \(visitor supplied, not a quote\): NGN 100,000/);
  assert.match(result.message, /Catalogue and order journey/);
  assert.match(result.message, /No price, availability, booking, order, payment/);
  assert.match(result.message, /Not assessed/);
});

test("draft round trip supports unfinished work and rejects malformed imports", () => {
  const draft = newLaunchDraft();
  assert.deepEqual(decodeLaunchDraft(encodeLaunchDraft(draft)), draft);
  assert.deepEqual(decodeLaunchDraft(encodeLaunchDraft(complete())), complete());
  for (const invalid of [
    { ...draft, project: "x".repeat(81) }, { ...draft, project: "\uD800" }, { ...draft, project: "abc\u0000" },
    { ...draft, outcome: 123 }, { ...draft, timing: "yesterday" }, { ...draft, acknowledged: "true" },
    { ...draft, readiness: { ...draft.readiness, unknown: "ready" } },
    { ...draft, readiness: { ...draft.readiness, audience: "verified" } },
  ]) assert.equal(parseLaunchDraft(invalid), null);
  assert.equal(decodeLaunchDraft("{"), null);
  assert.equal(decodeLaunchDraft(JSON.stringify({ version: 2, draft })), null);
  assert.equal(decodeLaunchDraft(" ".repeat(12001)), null);
});

test("real dossier contains scoped deliverables, unagreed stages and consistent draft", () => {
  const draft = complete();
  draft.readiness.audience = "ready";
  draft.readiness.content = "help";
  const files = launchDossier(draft);
  assert.deepEqual(files.map(f => f.name), ["enquiry.txt", "proposed-deliverables.csv", "delivery-roadmap.csv", "readiness.csv", "project.json", "README.txt"]);
  const get = (name: string) => files.find(f => f.name === name)?.text || "";
  assert.deepEqual(decodeLaunchDraft(get("project.json")), draft);
  assert.equal(get("proposed-deliverables.csv").trim().split("\r\n").length, 6);
  assert.equal(get("delivery-roadmap.csv").trim().split("\r\n").length, 6);
  assert.equal(get("readiness.csv").trim().split("\r\n").length, readinessItems.length + 1);
  assert.match(get("proposed-deliverables.csv"), /"Catalogue and order journey".*"Not agreed"/);
  assert.match(get("readiness.csv"), /Ready \(self-reported\)/);
  assert.match(get("readiness.csv"), /Needs help/);
  assert.match(get("README.txt"), /https:\/\/www.evansjep.com\/products\/commerce-launch-kit/);
  const zip = buildTextArchive(files);
  const buffer = Buffer.from(zip);
  assert.equal(buffer.readUInt32LE(0), 0x04034b50);
  assert.equal(buffer.readUInt32LE(buffer.length - 22), 0x06054b50);
  assert.equal(buffer.readUInt16LE(buffer.length - 12), files.length);
  assert.equal(launchDossier({ ...draft, packageId: "blueprint" }).find(f => f.name === "proposed-deliverables.csv")?.text.includes("Catalogue and order journey"), false);
});

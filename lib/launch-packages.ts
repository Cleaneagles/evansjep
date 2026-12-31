import { defaultCanonicalOrigin } from "./canonical-origin.ts";
import { publicContact } from "./public-contact.ts";
import type { ArchiveFile } from "./zip-archive.ts";

type Deliverable = { title: string; evidence: string; resource: string; href: string };
type Package = { id: string; name: string; audience: string; outcome: string; deliverables: readonly Deliverable[]; exclusions: string };
const business = { title: "Business and offer brief", evidence: "Audience, offer, assumptions, validation decision and a cost model reviewed with the owner.", resource: "Business Launch Kit", href: "/products/business-launch-kit" };
const brand = { title: "Visual identity and asset handover", evidence: "Reviewable identity direction, editable assets and colour and typography guidelines.", resource: "Brand Identity Launch Kit", href: "/products/brand-identity-kit" };
const website = { title: "Responsive public website", evidence: "Agreed pages, reviewed content, mobile and keyboard checks, working enquiry links and source handover.", resource: "Website Launch Kit", href: "/templates" };
const commerce = { title: "Catalogue and order journey", evidence: "Representative approved products, stock and basket checks, reviewed ordering responsibilities and handover.", resource: "Digital Commerce Launch Kit", href: "/products/commerce-launch-kit" };
const marketing = { title: "Launch campaign and measurement plan", evidence: "Reviewed channel plan, editable schedule, tracking conventions and agreed decision metrics.", resource: "Digital Marketing & Content Launch Kit", href: "/products/marketing-launch-kit" };

export const launchPackages: readonly Package[] = [
  { id: "blueprint", name: "Launch Blueprint", audience: "For an idea or early-stage business", outcome: "Clarify the offer, audience and the evidence needed for a first launch.", deliverables: [business, marketing], exclusions: "No website build, logo production, market research guarantee, advertising or implementation included unless separately scoped." },
  { id: "presence", name: "Professional Presence", audience: "For a professional, creator or service business", outcome: "Bring a clear identity, a purposeful website and a launch plan together.", deliverables: [business, brand, website, marketing], exclusions: "Hosting, domain registration, ongoing maintenance, custom applications, third-party subscriptions and paid campaigns require separate scope." },
  { id: "commerce", name: "Commerce Launch", audience: "For an independent retailer or small brand", outcome: "Shape a testable customer purchase journey, with a coherent catalogue and operating plan.", deliverables: [business, brand, website, commerce, marketing], exclusions: "No live payment processing, customer-data migration, tax or legal advice, logistics contracts, advertising spend or live publishing without separate authorization." },
];

export const readinessItems = [
  { id: "audience", label: "Audience and intended outcome defined" },
  { id: "content", label: "Content and asset usage rights reviewed" },
  { id: "decision", label: "Responsible decision-maker identified" },
  { id: "resources", label: "Resources and ongoing operating costs considered" },
] as const;
export const readinessOptions = [
  { id: "unknown", label: "Not assessed" }, { id: "ready", label: "Ready (self-reported)" }, { id: "help", label: "Needs help" },
] as const;
export const timingOptions = [
  { id: "flexible", label: "Flexible / discuss first" }, { id: "month", label: "Within one month (requested)" }, { id: "quarter", label: "Within one to three months (requested)" }, { id: "later", label: "Later" },
] as const;

export const launchStages = [
  { stage: "Discovery", owner: "Owner and provider", result: "Confirm audience, outcome, rights, dependencies and available resources." },
  { stage: "Scope and quotation", owner: "Owner and provider", result: "Agree written deliverables, exclusions, fees, timing and acceptance evidence before committing." },
  { stage: "Creation", owner: "As agreed", result: "Produce the agreed assets or implementation; review content and changes." },
  { stage: "Validation", owner: "Owner and provider", result: "Test the agreed criteria and record acceptance or required rework." },
  { stage: "Handover", owner: "Owner and provider", result: "Transfer agreed files and responsibilities; review support and ongoing costs." },
] as const;

export type LaunchDraft = { packageId: string; project: string; outcome: string; context: string; budget: string; timing: string; readiness: Record<string, string>; acknowledged: boolean };
export function newLaunchDraft(): LaunchDraft {
  return { packageId: "presence", project: "", outcome: "", context: "", budget: "", timing: "flexible", readiness: Object.fromEntries(readinessItems.map(({ id }) => [id, "unknown"])), acknowledged: false };
}
export function findLaunchPackage(id: string) { return launchPackages.find((item) => item.id === id); }

function clean(input: unknown, limit: number): string | null {
  if (typeof input !== "string" || input.length > limit) return null;
  for (const character of input) {
    const code = character.codePointAt(0) ?? 0;
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127 || (code >= 0xd800 && code <= 0xdfff)) return null;
  }
  return input.trim().replace(/\s+/gu, " ");
}
function isRecord(value: unknown): value is Record<string, unknown> { return !!value && typeof value === "object" && !Array.isArray(value); }
export function parseLaunchDraft(input: unknown): LaunchDraft | null {
  if (!isRecord(input) || typeof input.packageId !== "string" || !findLaunchPackage(input.packageId) || typeof input.timing !== "string" || !timingOptions.some(({ id }) => id === input.timing) || typeof input.acknowledged !== "boolean" || !isRecord(input.readiness)) return null;
  const project = clean(input.project, 80), outcome = clean(input.outcome, 320), context = clean(input.context, 240), budget = clean(input.budget, 80);
  if (project === null || outcome === null || context === null || budget === null) return null;
  const readiness: Record<string, string> = {};
  for (const { id } of readinessItems) {
    const value = input.readiness[id];
    if (typeof value !== "string" || !readinessOptions.some((option) => option.id === value)) return null;
    readiness[id] = value;
  }
  if (Object.keys(input.readiness).length !== readinessItems.length) return null;
  return { packageId: input.packageId, project, outcome, context, budget, timing: input.timing, readiness, acknowledged: input.acknowledged };
}
export function encodeLaunchDraft(draft: LaunchDraft): string {
  const checked = parseLaunchDraft(draft);
  if (!checked) throw new Error("Invalid launch draft.");
  return JSON.stringify({ version: 1, draft: checked }, null, 2);
}
export function decodeLaunchDraft(text: string): LaunchDraft | null {
  if (text.length > 12_000) return null;
  try {
    const document: unknown = JSON.parse(text);
    return isRecord(document) && document.version === 1 ? parseLaunchDraft(document.draft) : null;
  } catch { return null; }
}

const disclaimer = "Request for scope and quotation only. No price, availability, booking, order, payment, delivery date or authorization to start work is established.";
export function buildLaunchEnquiry(input: unknown): { ok: true; draft: LaunchDraft; item: Package; message: string; emailHref: string } | { ok: false; errors: string[] } {
  const draft = parseLaunchDraft(input);
  if (!draft) return { ok: false, errors: ["Check the package, field lengths and readiness selections."] };
  const item = findLaunchPackage(draft.packageId);
  if (!item) return { ok: false, errors: ["Choose a launch package."] };
  const errors = [];
  if (draft.project.length < 3) errors.push("Enter a project name of at least three characters.");
  if (draft.outcome.length < 20) errors.push("Describe the intended outcome in at least 20 characters.");
  if (!draft.acknowledged) errors.push("Confirm that these details are non-confidential and this is an enquiry only.");
  if (errors.length) return { ok: false, errors };
  const timing = timingOptions.find(({ id }) => id === draft.timing)?.label;
  const message = [
    "EVANS JEP — Launch package enquiry", `Package: ${item.name}`, `Project: ${draft.project}`,
    `Intended outcome: ${draft.outcome}`, `Existing situation: ${draft.context || "Not provided"}`,
    `Budget indication (visitor supplied, not a quote): ${draft.budget || "Please discuss scope and quotation"}`,
    `Requested timing: ${timing}`, "", "Proposed scope for discussion:",
    ...item.deliverables.map(({ title }) => `- ${title}`),
    "", "Readiness (self-reported):",
    ...readinessItems.map(({ id, label }) => `- ${label}: ${readinessOptions.find((option) => option.id === draft.readiness[id])?.label}`),
    "", disclaimer, "Please confirm suitability, exact scope, exclusions, fees and next steps in writing.",
  ].join("\n");
  const emailHref = `${publicContact.href}?subject=${encodeURIComponent("Launch package enquiry — " + item.name)}&body=${encodeURIComponent(message)}`;
  return { ok: true, draft, item, message, emailHref };
}

// Protect spreadsheet consumers from formula injection, and quote each field.
function csvCell(value: string): string {
  const safe = /^[\s]*[=+@-]/u.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}
function csv(rows: readonly (readonly string[])[]): string { return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n"; }

export function launchDossier(input: unknown): ArchiveFile[] {
  const result = buildLaunchEnquiry(input);
  if (!result.ok) throw new Error("Complete the enquiry before preparing a dossier.");
  const { draft, item, message } = result;
  return [
    { name: "enquiry.txt", text: message + "\n" },
    { name: "proposed-deliverables.csv", text: csv([["Deliverable", "Proposed acceptance evidence", "Status", "Owner"], ...item.deliverables.map(({ title, evidence }) => [title, evidence, "Not agreed", "To be agreed"])]) },
    { name: "delivery-roadmap.csv", text: csv([["Stage", "Proposed responsibility", "Expected outcome", "Status"], ...launchStages.map(({ stage, owner, result: outcome }) => [stage, owner, outcome, "Not agreed"])]) },
    { name: "readiness.csv", text: csv([["Requirement", "Self-reported status", "Next discussion"], ...readinessItems.map(({ id, label }) => [label, readinessOptions.find((option) => option.id === draft.readiness[id])?.label || "Not assessed", draft.readiness[id] === "ready" ? "Confirm supporting evidence" : "Clarify what is needed"])]) },
    { name: "project.json", text: encodeLaunchDraft(draft) },
    { name: "README.txt", text: [item.name + " — enquiry dossier", disclaimer, "", "Proposed exclusions:", item.exclusions, "", "Free preparation resources:", ...item.deliverables.map(({ resource, href }) => `- ${resource}: ${defaultCanonicalOrigin}${href}`), "", "Review the enquiry.txt file before sending it yourself using your email app. Keep this dossier private. CSV files are editable planning matrices; they do not record actual provider acceptance.", "No files are transmitted or saved by the site."].join("\n") },
  ];
}

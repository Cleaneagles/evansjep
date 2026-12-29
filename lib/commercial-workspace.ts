// Pure, deterministic commercial lifecycle for synthetic acceptance.
// No network, authentication, persistence, payment, signature, or delivery side effects.
export const commercialStages = ["submitted", "reviewing", "proposal-draft", "proposal-shared", "revision-requested", "scope-confirmed", "active", "completed"] as const;
export type CommercialStage = (typeof commercialStages)[number];
export const stageLabels: Record<CommercialStage, string> = {
  submitted: "New enquiry", reviewing: "Under review", "proposal-draft": "Proposal draft",
  "proposal-shared": "Proposal ready", "revision-requested": "Revision requested",
  "scope-confirmed": "Scope confirmed", active: "In delivery", completed: "Completed",
};
export type Actor = { id: string; verified: boolean; role: "founder" | "client" };
export type Package = "essential" | "expanded";
export type Proposal = {
  revision: number; option: Package; status: "draft" | "shared" | "revision-requested" | "confirmed";
  currency: "NGN"; items: readonly { title: string; minor: number }[];
  duration: string; exclusions: string;
};
export type MilestoneStatus = "pending" | "working" | "review" | "revision" | "accepted";
export type Milestone = { id: string; title: string; evidence: string; status: MilestoneStatus };
export type CommercialEvent = { version: number; actor: "founder" | "client"; title: string };
export type Communication = { version: number; author: "founder" | "client"; message: string };
export type Project = {
  id: string; owner: string; organization: string; title: string; service: string; outcome: string;
  stage: CommercialStage; version: number; internalNote: string;
  proposals: readonly Proposal[]; milestones: readonly Milestone[];
  correspondence: readonly Communication[]; audit: readonly CommercialEvent[];
};
export const sampleFounder: Actor = { id: "demo-founder", verified: true, role: "founder" };
export const sampleClients = [
  { id: "demo-school", name: "Cedar Grove School" },
  { id: "demo-community", name: "Harbour Community Centre" },
  { id: "demo-studio", name: "Fieldstone Studio" },
] as const;
export const clientReasons = [
  "Please clarify the included deliverables.",
  "Please review the proposed timeframe.",
  "Please clarify the estimated cost and exclusions.",
] as const;
export const milestoneReasons = [
  "Please review the accessibility and clarity of the deliverable.",
  "Please clarify the requirements before acceptance.",
] as const;
export const messageOptions = {
  founder: ["We are reviewing the sample requirements.", "The sample next steps are ready for review.", "Thank you for your simulated feedback."],
  client: ["I would like to clarify the sample requirements.", "I have reviewed the sample update.", "Please confirm the next sample step."],
} as const;

type Action =
  | { type: "review" }
  | { type: "draft"; option: Package }
  | { type: "share" }
  | { type: "request-revision"; reason: string }
  | { type: "confirm-scope" }
  | { type: "start-project" }
  | { type: "start-milestone"; milestone: string }
  | { type: "submit-milestone"; milestone: string }
  | { type: "accept-milestone"; milestone: string }
  | { type: "revise-milestone"; milestone: string; reason: string }
  | { type: "complete" }
  | { type: "message"; message: string };
export type Command = Action & { id: string; expectedVersion: number };
export type ProjectView = Omit<Project, "owner" | "internalNote" | "audit"> & { internalNote?: string; audit?: readonly CommercialEvent[] };
export type CommandResult = { ok: true; projects: readonly Project[] } | { ok: false; error: string };

const sampleMilestones = (service: string): Milestone[] => {
  const titles = service === "Digital products & applications"
    ? ["Problem and prototype", "Functional sample", "Validation and handover"]
    : ["Discovery and requirements", "Design and implementation", "Validation and handover"];
  const evidence = ["Reviewed scope and requirements checklist", "Reviewable sample deliverable and feedback record", "Acceptance checklist and handover summary"];
  return titles.map((title, i) => ({ id: `milestone-${i + 1}`, title, evidence: evidence[i], status: "pending" }));
};
export function quote(service: string, revision: number, option: Package): Proposal {
  // These are clearly fictional examples; amounts are integers in minor units.
  const product = service === "Digital products & applications";
  const items = [
    { title: "Discovery and requirements", minor: 5_000_000 },
    { title: product ? "Prototype and implementation" : "Design and implementation", minor: product ? 25_000_000 : 15_000_000 },
    { title: "Validation and handover", minor: 5_000_000 },
    ...(option === "expanded" ? [{ title: "Additional review and content guidance", minor: 7_500_000 }] : []),
  ];
  return { revision, option, status: "draft", currency: "NGN", items, duration: option === "expanded" ? "Illustrative six-week plan" : "Illustrative four-week plan", exclusions: "Hosting, third-party subscriptions and ongoing support are excluded. No actual price or binding terms." };
}
export function quoteTotal(proposal: Proposal) {
  return proposal.items.reduce((total, item) => total + item.minor, 0);
}
export function paymentSchedule(proposal: Proposal) {
  const total = quoteTotal(proposal);
  const initial = Math.floor(total * 40 / 100);
  const review = Math.floor(total * 40 / 100);
  return [
    { title: "Illustrative preparation allocation", minor: initial },
    { title: "Illustrative implementation allocation", minor: review },
    { title: "Illustrative handover allocation", minor: total - initial - review },
  ];
}
function base(id: string, owner: string, organization: string, title: string, service: string, outcome: string): Project {
  return { id, owner, organization, title, service, outcome, stage: "submitted", version: 1,
    internalNote: "Synthetic founder-only planning note. Confirm suitability before preparing any real quotation.",
    proposals: [], milestones: sampleMilestones(service), correspondence: [],
    audit: [{ version: 1, actor: "client", title: "Example enquiry received" }] };
}
export function sampleProjects(): Project[] {
  const school = base("EJ-SAMPLE-101", sampleClients[0].id, sampleClients[0].name, "School information website", "Website design & development", "Create an accessible public information site with clear admissions and visitor information.");
  const community = base("EJ-SAMPLE-102", sampleClients[1].id, sampleClients[1].name, "Community services website", "Website design & development", "Make programme information and contact routes easy to find.");
  const studio = base("EJ-SAMPLE-103", sampleClients[2].id, sampleClients[2].name, "Inventory prototype", "Digital products & applications", "Explore a small inventory workflow through a reviewable sample product.");
  return [
    school,
    { ...community, stage: "proposal-shared", version: 2, proposals: [{ ...quote(community.service, 1, "essential"), status: "shared" }], audit: [...community.audit, { version: 2, actor: "founder", title: "Example proposal shared" }] },
    { ...studio, stage: "active", version: 2, proposals: [{ ...quote(studio.service, 1, "essential"), status: "confirmed" }],
      milestones: studio.milestones.map((m, i) => ({ ...m, status: i === 0 ? "review" : "pending" })),
      audit: [...studio.audit, { version: 2, actor: "founder", title: "Example project prepared for milestone review" }] },
  ];
}
function isFounder(actor: Actor) {
  return actor.verified === true && actor.role === "founder" && actor.id === sampleFounder.id;
}
function canRead(actor: Actor, project: Project) {
  return isFounder(actor) || (actor.verified === true && actor.role === "client" && actor.id === project.owner && sampleClients.some((c) => c.id === actor.id));
}
export function projectView(projects: readonly Project[], actor: Actor): ProjectView[] {
  return projects.filter((project) => canRead(actor, project)).map((project) => {
    const { owner: _owner, internalNote, audit, ...data } = project;
    if (isFounder(actor)) return { ...data, internalNote, audit };
    return {
      ...data,
      stage: data.stage === "proposal-draft" ? "reviewing" : data.stage,
      proposals: data.proposals.filter((p) => p.status !== "draft"),
      milestones: data.stage === "active" || data.stage === "completed" ? data.milestones : [],
    };
  });
}
const own = (value: object, key: string) => Object.hasOwn(value, key);
const founderOnly = ["review", "draft", "share", "start-project", "start-milestone", "submit-milestone", "complete"];
const clientOnly = ["request-revision", "confirm-scope", "accept-milestone", "revise-milestone"];
function validCommand(input: unknown): input is Command {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const c = input as Record<string, unknown>;
  if (!own(c, "type") || !own(c, "id") || !own(c, "expectedVersion") || typeof c.id !== "string" || !/^EJ-SAMPLE-10[1-3]$/u.test(c.id) || !Number.isSafeInteger(c.expectedVersion) || Number(c.expectedVersion) < 1 || typeof c.type !== "string") return false;
  const fields: Record<string, string[]> = { review: [], draft: ["option"], share: [], "request-revision": ["reason"], "confirm-scope": [], "start-project": [], "start-milestone": ["milestone"], "submit-milestone": ["milestone"], "accept-milestone": ["milestone"], "revise-milestone": ["milestone", "reason"], complete: [], message: ["message"] };
  if (!own(fields, c.type)) return false;
  const allowed = ["type", "id", "expectedVersion", ...fields[c.type]];
  if (Object.keys(c).length !== allowed.length || !Object.keys(c).every((k) => allowed.includes(k)) || !allowed.every((k) => own(c, k))) return false;
  if (c.type === "draft" && c.option !== "essential" && c.option !== "expanded") return false;
  if (own(c, "milestone") && (typeof c.milestone !== "string" || !/^milestone-[1-3]$/u.test(c.milestone))) return false;
  if (c.type === "request-revision" && !clientReasons.some((r) => r === c.reason)) return false;
  if (c.type === "revise-milestone" && !milestoneReasons.some((r) => r === c.reason)) return false;
  return c.type !== "message" || [...messageOptions.founder, ...messageOptions.client].some((m) => m === c.message);
}
const refuse = (error: string): CommandResult => ({ ok: false, error });
export function executeCommercial(projects: readonly Project[], actor: Actor, input: unknown): CommandResult {
  if (!validCommand(input)) return refuse("Invalid sample action.");
  const p = projects.find((project) => project.id === input.id);
  if (!p || !canRead(actor, p)) return refuse("Project unavailable.");
  if ((founderOnly.includes(input.type) && !isFounder(actor)) || (clientOnly.includes(input.type) && (actor.role !== "client" || actor.id !== p.owner))) return refuse("This role cannot perform that action.");
  if (p.version !== input.expectedVersion) return refuse("The project changed. Refresh the selection.");
  if (p.audit.length >= 80) return refuse("Sample activity limit reached. Reset the walkthrough.");
  let next: Project = { ...p, version: p.version + 1 };
  let title = "";
  const latest = p.proposals.at(-1);
  const updateProposal = (status: Proposal["status"]) => p.proposals.map((proposal) => proposal.revision === latest?.revision ? { ...proposal, status } : proposal);
  const logMessage = (message: string) => { next = { ...next, correspondence: [...p.correspondence, { version: next.version, author: actor.role, message }] }; };
  switch (input.type) {
    case "review":
      if (p.stage === "submitted") { next.stage = "reviewing"; title = "Enquiry moved into review"; }
      break;
    case "draft":
      if ((p.stage === "reviewing" || p.stage === "revision-requested" || p.stage === "proposal-draft") && p.proposals.length < 8) {
        const replace = latest?.status === "draft";
        next.proposals = [...(replace ? p.proposals.slice(0, -1) : p.proposals), quote(p.service, replace ? latest.revision : (latest?.revision ?? 0) + 1, input.option)];
        next.stage = "proposal-draft"; title = "Sample proposal prepared";
      }
      break;
    case "share":
      if (p.stage === "proposal-draft" && latest?.status === "draft") { next.proposals = updateProposal("shared"); next.stage = "proposal-shared"; title = "Sample proposal made available"; }
      break;
    case "request-revision":
      if (p.stage === "proposal-shared" && latest?.status === "shared") { next.proposals = updateProposal("revision-requested"); next.stage = "revision-requested"; logMessage(input.reason); title = "Client requested a proposal revision"; }
      break;
    case "confirm-scope":
      if (p.stage === "proposal-shared" && latest?.status === "shared") { next.proposals = updateProposal("confirmed"); next.stage = "scope-confirmed"; title = "Client confirmed sample scope (non-binding)"; }
      break;
    case "start-project":
      if (p.stage === "scope-confirmed" && latest?.status === "confirmed") { next.stage = "active"; title = "Illustrative project opened"; }
      break;
    case "start-milestone":
    case "submit-milestone":
    case "accept-milestone":
    case "revise-milestone": {
      if (p.stage !== "active") break;
      const first = p.milestones.find((m) => m.status !== "accepted");
      if (!first || first.id !== input.milestone) break;
      const status = input.type === "start-milestone" && (first.status === "pending" || first.status === "revision") ? "working"
        : input.type === "submit-milestone" && first.status === "working" ? "review"
        : input.type === "accept-milestone" && first.status === "review" ? "accepted"
        : input.type === "revise-milestone" && first.status === "review" ? "revision" : null;
      if (!status) break;
      next.milestones = p.milestones.map((m) => m.id === first.id ? { ...m, status } : m);
      if (input.type === "revise-milestone") logMessage(input.reason);
      title = `${first.title}: ${status}`; break;
    }
    case "complete":
      if (p.stage === "active" && p.milestones.length > 0 && p.milestones.every((m) => m.status === "accepted")) { next.stage = "completed"; title = "Sample project completed"; }
      break;
    case "message":
      if (p.stage !== "completed" && messageOptions[actor.role].some((m) => m === input.message) && p.correspondence.length < 20) { logMessage(input.message); title = "Sample message added"; }
      break;
  }
  if (!title) return refuse("This action is not available at the current stage.");
  next.audit = [...p.audit, { version: next.version, actor: actor.role, title }];
  return { ok: true, projects: projects.map((project) => project.id === p.id ? next : project) };
}

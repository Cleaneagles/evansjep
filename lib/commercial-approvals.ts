import { quote, sampleProjects, type Proposal } from "./commercial-workspace.ts";

export const seats = {
  operator: "Operator",
  founder: "Founder",
  school: "School client",
  community: "Community client",
} as const;
export type Seat = keyof typeof seats;
export const operations = {
  qualify: "Qualify enquiry",
  decline: "Decline enquiry",
  essential: "Prepare essential scope",
  expanded: "Prepare expanded scope",
  return: "Return for revision",
  approve: "Approve scope and quotation",
  share: "Share approved revision",
  revise: "Request scope changes",
  confirm: "Confirm sample scope",
  agreement: "Record sample agreement",
  onboard: "Authorize sample onboarding",
  register: "Register my organization",
  verify: "Verify organization assignment",
  reject: "Decline registration",
  activate: "Activate engagement",
  submitWork: "Submit current milestone",
  rework: "Request milestone changes",
  acceptWork: "Accept milestone",
  close: "Close engagement",
  revoke: "Revoke engagement access",
} as const;
export type Operation = keyof typeof operations;
export const stages = {
  received: "Awaiting triage", declined: "Declined", qualified: "Ready for drafting",
  review: "Awaiting founder review", changes: "Revision requested", approved: "Approved for sharing",
  shared: "Awaiting client review", confirmed: "Scope confirmed", agreement: "Agreement recorded",
  onboarded: "Onboarding authorized",
  registered: "Registration submitted", verified: "Awaiting activation", rejected: "Registration declined",
  active: "In progress", submitted: "Milestone ready for review", rework: "Changes requested",
  delivered: "All milestones accepted", closed: "Engagement complete", revoked: "Access revoked",
} as const;
type Stage = keyof typeof stages;
type Entry = { version: number; seat: Seat; operation: Operation; revision: number; at: number };
type Revision = { proposal: Proposal; expires: number; shared: boolean };
export type Enquiry = {
  id: string; organization: string; title: string; service: string; outcome: string;
  owner: "school" | "community"; version: number; stage: Stage;
  revisions: readonly Revision[]; events: readonly Entry[];
};
export function initialEnquiries(): Enquiry[] {
  return sampleProjects().slice(0, 2).map(({ id, organization, title, service, outcome }, index) => ({
    id, organization, title, service, outcome, owner: index === 0 ? "school" : "community",
    version: 1, stage: "received", revisions: [], events: [],
  }));
}
const staff = (seat: Seat) => seat === "operator" || seat === "founder";
const eligible = (item: Enquiry, seat: Seat) => staff(seat) || item.owner === seat;
const nextStage: Record<Operation, Stage> = {
  qualify: "qualified", decline: "declined", essential: "review", expanded: "review",
  return: "changes", approve: "approved", share: "shared", revise: "changes",
  confirm: "confirmed", agreement: "agreement", onboard: "onboarded",
  register: "registered", verify: "verified", reject: "rejected", activate: "active",
  submitWork: "submitted", rework: "rework", acceptWork: "active", close: "closed", revoke: "revoked",
};
function accepted(item: Enquiry) {
  return item.events.filter(event => event.operation === "acceptWork").length;
}
function engagement(item: Enquiry) {
  const registration = item.events.find(event => event.operation === "register");
  if (!registration) return null;
  const activation = item.events.find(event => event.operation === "activate");
  const scope = item.revisions.at(-1)?.proposal;
  const completed = accepted(item);
  return {
    registeredAt: registration.at,
    activatedAt: activation?.at,
    revision: registration.revision,
    completed,
    milestones: activation && scope ? scope.items.map(({ title }, index) => ({
      title, status: index < completed ? "Accepted" : index > completed ? "Upcoming" :
        item.stage === "submitted" ? "Ready for review" : item.stage === "rework" ? "Changes requested" : "In progress",
    })) : [],
  };
}
function expired(item: Enquiry, now: number) {
  const last = item.revisions.at(-1);
  return !!last && ["review", "approved", "shared", "confirmed"].includes(item.stage) && now >= last.expires;
}
function actions(item: Enquiry, seat: Seat, now: number): Operation[] {
  if (!eligible(item, seat)) return [];
  const draft: Operation[] = item.revisions.length < 8 ? ["essential", "expanded"] : [];
  if (expired(item, now)) return seat === "operator" ? [...draft, "decline"] : [];
  if (item.version >= 64) return [];
  const canRevoke = ["registered", "verified", "active", "submitted", "rework", "delivered", "closed"].includes(item.stage);
  if (seat === "founder" && canRevoke) {
    if (item.stage === "verified") return ["activate", "reject"];
    if (item.stage === "delivered") return ["close", "revoke"];
    return ["revoke"];
  }
  switch (item.stage) {
    case "received": return seat === "operator" ? ["qualify", "decline"] : [];
    case "qualified":
    case "changes": return seat === "operator" ? [...draft, "decline"] : [];
    case "review": return seat === "founder" ? ["approve", "return"] : [];
    case "approved": return seat === "operator" ? ["share"] : [];
    case "shared": return seat === item.owner ? ["confirm", "revise"] : [];
    case "confirmed": return seat === "operator" ? ["agreement"] : [];
    case "agreement": return seat === "founder" ? ["onboard"] : [];
    case "onboarded": return seat === item.owner ? ["register"] : [];
    case "registered": return seat === "operator" ? ["verify", "reject"] : [];
    case "active":
    case "rework": return seat === "operator" ? ["submitWork"] : [];
    case "submitted": {
      if (seat !== item.owner) return [];
      // Reserve one accept per remaining item, one submit between items, closure and revocation.
      const remaining = (item.revisions.at(-1)?.proposal.items.length ?? 0) - accepted(item);
      return item.version + 2 * remaining + 3 <= 64 ? ["acceptWork", "rework"] : ["acceptWork"];
    }
    default: return [];
  }
}
export function approvalView(records: readonly Enquiry[], seat: Seat, now: number) {
  return records.filter((item) => eligible(item, seat) && (staff(seat) || item.stage !== "revoked")).map((item) => {
    const internal = staff(seat);
    const hidden = !internal && ["received", "qualified", "review", "approved", "changes"].includes(item.stage);
    const visible = item.revisions.filter((r) => internal || r.shared);
    const status = hidden ? "Under review" : expired(item, now) ? "Quotation expired" : stages[item.stage];
    return {
      id: item.id, title: item.title, organization: item.organization, outcome: item.outcome,
      status, engagement: engagement(item), version: item.version, operations: actions(item, seat, now),
      revisions: visible.map(({ proposal, expires }) => ({ proposal: { ...proposal,
        items: proposal.items.map((i) => ({ ...i })) }, expires })),
      ...(internal ? { events: item.events.map((event) => ({ ...event })) } : {}),
    };
  });
}
export type ApprovalView = ReturnType<typeof approvalView>;
export type Decision = { id: string; operation: Operation; version: number };
function validDecision(input: unknown): input is Decision {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const value = input as Record<string, unknown>;
  return Object.keys(value).length === 3 && ["id", "operation", "version"].every((key) => Object.hasOwn(value, key)) &&
    typeof value.id === "string" && typeof value.operation === "string" && Object.hasOwn(operations, value.operation) &&
    Number.isSafeInteger(value.version) && Number(value.version) > 0;
}
type Result = { ok: true; records: Enquiry[] } | { ok: false; status: 400 | 403 | 409 };
export function decide(records: readonly Enquiry[], seat: Seat, input: unknown, now: number): Result {
  if (!validDecision(input) || !Number.isSafeInteger(now) || now < 0) return { ok: false, status: 400 };
  const item = records.find((entry) => entry.id === input.id);
  if (!item || !eligible(item, seat) || (item.stage === "revoked" && !staff(seat))) return { ok: false, status: 403 };
  if (item.version !== input.version) return { ok: false, status: 409 };
  const op = input.operation;
  if (!actions(item, seat, now).includes(op)) return { ok: false, status: 403 };
  let revisions = item.revisions;
  if (op === "essential" || op === "expanded") {
    const proposal = quote(item.service, revisions.length + 1, op);
    revisions = [...revisions, { proposal, expires: now + 14 * 86400000, shared: false }];
  } else if (op === "share" || op === "confirm" || op === "revise") {
    const status: Proposal["status"] = op === "share" ? "shared" : op === "confirm" ? "confirmed" : "revision-requested";
    revisions = revisions.map((entry, i) => i === revisions.length - 1
      ? { ...entry, shared: true, proposal: { ...entry.proposal, status } } : entry);
  }
  const version = item.version + 1;
  const event = { version, seat, operation: op, revision: revisions.length, at: now };
  const stage = op === "acceptWork" && accepted(item) + 1 === revisions.at(-1)?.proposal.items.length
    ? "delivered" : nextStage[op];
  const updated: Enquiry = { ...item, version, stage, revisions, events: [...item.events, event] };
  return { ok: true, records: records.map((record) => record.id === item.id ? updated : record) };
}

import assert from "node:assert/strict";
import test from "node:test";
import { buildQuickServiceBrief, buildServiceBrief, deliveryStages, draftLimits, emptyServiceDraft, findProfessionalService, onboardingChecklist, professionalServices, serviceForRoadmap, SERVICE_MESSAGE_LIMIT, type ServiceDraft } from "../lib/professional-services.ts";
import { startingPoints } from "../lib/starting-points.ts";

const valid: ServiceDraft = {
  audience: "church", stage: "planning", request: "quotation", project: "Fictional church website",
  outcome: "Help visitors find public service information and contact the office.",
  context: "Existing approved text and fictional schedule; no donations or member records.",
  scope: ["new-website", "content"], timeline: "quarter", budget: "range", budgetRange: "NGN 100000–200000 (example only)", acknowledged: true,
};

test("catalogue includes distinct scopes, preparation links and every starting-point mapping", () => {
  assert.equal(professionalServices.length, 6);
  assert.equal(new Set(professionalServices.map((service) => service.id)).size, 6);
  for (const service of professionalServices) {
    assert.equal(findProfessionalService(service.id), service);
    assert.ok(service.outcomes.length >= 3);
    assert.ok(service.scope.length >= 4);
    assert.equal(new Set(service.scope.map((option) => option.id)).size, service.scope.length);
    assert.ok(service.preparation.every((resource) => resource.href.startsWith("/")));
  }
  for (const point of startingPoints) assert.ok(serviceForRoadmap(point.id), point.id);
  assert.equal(serviceForRoadmap("unknown"), undefined);
  assert.equal(deliveryStages.length, 5);
});

test("valid enquiry maps only canonical service options and stays within contact payload bounds", () => {
  const result = buildServiceBrief("websites", { ...valid, unexpected: "NOT_INCLUDED", email: "test@example.invalid" });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.ok(result.message.includes("Website design & development"));
  assert.ok(result.message.includes("Church or faith organization"));
  assert.ok(result.message.includes("Scope and quotation request"));
  assert.ok(result.message.includes("- New public website"));
  assert.ok(result.message.includes("not a quotation, agreement, order"));
  assert.ok(!result.message.includes("NOT_INCLUDED"));
  assert.ok(!result.message.includes("test@example.invalid"));
  assert.ok(result.message.length <= SERVICE_MESSAGE_LIMIT);
  const service = findProfessionalService("websites");
  assert.ok(service);
  const checklist = onboardingChecklist(service, result.message);
  for (const step of deliveryStages) assert.ok(checklist.includes(`[ ] ${step.title}`));
  assert.ok(checklist.includes("No stage implies acceptance"));
  assert.ok(checklist.includes(service.boundaries));
});

test("enquiry rejects malformed, unregistered, duplicate, mismatched or missing inputs", () => {
  for (const input of [null, [], "", emptyServiceDraft, { ...valid, audience: "unknown" }, { ...valid, request: "purchase" }, { ...valid, acknowledged: false }, { ...valid, outcome: "Too short" }, { ...valid, scope: [] }, { ...valid, scope: ["new-website", "new-website"] }, { ...valid, scope: ["payment"] }, { ...valid, budgetRange: "" }, { ...valid, context: "A".repeat(draftLimits.context + 1) }, { ...valid, project: "A\u0000B" }]) {
    assert.equal(buildServiceBrief("websites", input).ok, false);
  }
  assert.equal(buildServiceBrief("unknown", valid).ok, false);
});

test("optional context and unselected budget range are omitted safely", () => {
  const result = buildServiceBrief("websites", { ...valid, context: "   ", budget: "review", budgetRange: "UNUSED" });
  assert.ok(result.ok);
  assert.ok(result.message.includes("Context: Not provided"));
  assert.ok(result.message.includes("Need a scoped quotation first"));
  assert.ok(!result.message.includes("UNUSED"));
});

test("maximum permitted plain-text draft fits the existing correspondence limit", () => {
  const service = findProfessionalService("websites");
  assert.ok(service);
  const result = buildServiceBrief("websites", { ...valid, project: "x".repeat(draftLimits.project), outcome: "y".repeat(draftLimits.outcome), context: "z".repeat(draftLimits.context), budgetRange: "b".repeat(draftLimits.budgetRange), scope: service.scope.map((item) => item.id) });
  assert.ok(result.ok);
  assert.ok(result.message.length < SERVICE_MESSAGE_LIMIT);
});

test("quick brief captures only the essentials and leaves scope for discussion", () => {
  const result = buildQuickServiceBrief("websites", { ...emptyServiceDraft, outcome: valid.outcome, timeline: "quarter", budget: "review", acknowledged: true, project: "UNUSED_TITLE", email: "private@example.invalid" });
  assert.ok(result.ok);
  assert.match(result.message, /Quick project enquiry/);
  assert.match(result.message, /To be clarified together/);
  assert.match(result.message, /Need a scoped quotation first/);
  assert.doesNotMatch(result.message, /UNUSED_TITLE|private@example.invalid/);
  assert.match(result.message, /not a quotation, agreement, order/);
});

test("quick brief validates canonical scope, explicit budget status and non-confidential acknowledgment", () => {
  const minimal = { ...emptyServiceDraft, outcome: valid.outcome, timeline: "quarter", budget: "review", acknowledged: true };
  for (const invalid of [null, [], {}, { ...minimal, outcome: "Short" }, { ...minimal, timeline: "unknown-option" }, { ...minimal, budget: "invalid" }, { ...minimal, budget: "range" }, { ...minimal, scope: ["payment"] }, { ...minimal, scope: ["content", "content"] }, { ...minimal, scope: null }, { ...minimal, context: "bad\u0000text" }, { ...minimal, acknowledged: false }]) {
    assert.equal(buildQuickServiceBrief("websites", invalid).ok, false);
  }
  assert.equal(buildQuickServiceBrief("unknown", minimal).ok, false);
  const enriched = buildQuickServiceBrief("websites", { ...minimal, scope: ["content"], context: "Approved example context.", budget: "range", budgetRange: "NGN 100000–200000 (synthetic)" });
  assert.ok(enriched.ok);
  assert.match(enriched.message, /- Content, pages and updates/);
  assert.match(enriched.message, /Approved example context/);
  assert.match(enriched.message, /NGN 100000–200000/);
  assert.ok(enriched.message.length <= SERVICE_MESSAGE_LIMIT);
});


test("every registered service supports a quick brief and a complete bounded optional scope", () => {
  for (const service of professionalServices) {
    const essentials = { ...emptyServiceDraft, outcome: "A fictional outcome for initial discussion and review.", timeline: "flexible", budget: "undecided", acknowledged: true };
    const quick = buildQuickServiceBrief(service.id, essentials);
    assert.ok(quick.ok, service.id);
    assert.ok(quick.message.includes(`Service: ${service.title}`));
    assert.ok(quick.message.includes("To be clarified together"));
    const complete = buildQuickServiceBrief(service.id, { ...essentials, context: "x".repeat(draftLimits.context), outcome: "y".repeat(draftLimits.outcome), scope: service.scope.map((option) => option.id), budget: "range", budgetRange: "NGN 100000–200000 (synthetic)" });
    assert.ok(complete.ok, service.id);
    assert.ok(complete.message.length <= SERVICE_MESSAGE_LIMIT);
    for (const option of service.scope) assert.ok(complete.message.includes(`- ${option.label}`));
    assert.ok(onboardingChecklist(service, complete.message).includes(service.boundaries));
  }
});

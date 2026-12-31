export type ServiceOption = { id: string; label: string };
export type ProfessionalService = {
  id: string;
  title: string;
  description: string;
  audiences: string;
  outcomes: readonly string[];
  scope: readonly ServiceOption[];
  contextPrompt: string;
  boundaries: string;
  preparation: readonly { title: string; href: string }[];
};

export const professionalServices: readonly ProfessionalService[] = [
  {
    id: "websites",
    title: "Website design & development",
    description: "Plan and develop an accessible digital presence around the information and actions your audience needs.",
    audiences: "Businesses, churches, schools, nonprofits, professionals and community organizations.",
    outcomes: ["Clear public information and purposeful navigation", "Responsive, accessible pages and appropriate enquiry pathways", "Content ownership, editorial maintenance and handover planning"],
    scope: [
      { id: "new-website", label: "New public website" },
      { id: "redesign", label: "Existing website redesign" },
      { id: "content", label: "Content, pages and updates" },
      { id: "enquiries", label: "Enquiry or registration workflow" },
      { id: "maintenance", label: "Hosting, maintenance and handover planning" },
    ],
    contextPrompt: "What pages and visitor actions matter most? Is there an existing site, approved content or domain? Do not include login details.",
    boundaries: "No assumption of access to existing systems or ownership of supplied media. Registration, donations, student records and other sensitive workflows require separate privacy, security and operational review.",
    preparation: [{ title: "Website requirements roadmap", href: "/start/website" }, { title: "Practice a website brief", href: "/studio/website" }],
  },
  {
    id: "commerce",
    title: "E-commerce & digital selling",
    description: "Define a digital store around your products, customers, fulfillment and the responsibilities of operating it.",
    audiences: "Retailers, independent brands, distributors and businesses planning online selling.",
    outcomes: ["Product catalogue and customer purchase journey", "Inventory, fulfillment and returns requirements", "Appropriate payment integration and operational readiness assessment"],
    scope: [
      { id: "catalogue", label: "Product catalogue or storefront" },
      { id: "ordering", label: "Cart and order workflow" },
      { id: "inventory", label: "Stock, administration and fulfillment" },
      { id: "payment", label: "Payment integration requirements" },
      { id: "operations", label: "Commerce operations and maintenance" },
    ],
    contextPrompt: "Describe the product types, current sales channels, order fulfillment and what is already in place. Do not enter payment credentials or customer records.",
    boundaries: "Payment capability, transactional terms, eligibility, taxation and logistics are evaluated separately. No live payment, order fulfillment or revenue outcome is promised by this inquiry.",
    preparation: [{ title: "Business development roadmap", href: "/start/business" }, { title: "Validate a business offer", href: "/studio/business" }],
  },
  {
    id: "products",
    title: "Digital products & applications",
    description: "Move from a defined user problem to a scoped prototype or application through considered engineering.",
    audiences: "Founders, product teams, independent creators and organizations with a digital product idea.",
    outcomes: ["User needs, core journeys and a prioritized product scope", "Architecture, data boundaries and a testable prototype plan", "Acceptance criteria, maintenance responsibilities and release readiness"],
    scope: [
      { id: "prototype", label: "Product concept and prototype" },
      { id: "web-app", label: "Web application or client portal" },
      { id: "workflow", label: "Application workflows and administration" },
      { id: "integration", label: "API or systems integration" },
      { id: "testing", label: "Engineering assessment and testing" },
    ],
    contextPrompt: "Who will use the product, what should they be able to do, and what is the smallest useful first release? Describe non-confidential requirements only.",
    boundaries: "A prototype is not a production-ready product. Hosting, third-party services, data protection, security, integrations and operational support are scoped only after discovery.",
    preparation: [{ title: "Digital product roadmap", href: "/start/product" }, { title: "Design a testable product", href: "/studio/product" }],
  },
  {
    id: "business",
    title: "Business & idea development",
    description: "Bring structure to an emerging idea, evaluate assumptions and design an evidence-based next step.",
    audiences: "Aspiring founders, early-stage businesses and people who need clarity before committing to a build.",
    outcomes: ["A clear problem, audience and proposed value", "A prioritized validation experiment or concept brief", "Practical commercial and digital development requirements"],
    scope: [
      { id: "idea", label: "Idea clarification and problem definition" },
      { id: "validation", label: "Market or user validation planning" },
      { id: "offer", label: "Offer and business model structure" },
      { id: "launch", label: "First-release or launch planning" },
      { id: "digital-direction", label: "Digital strategy and technical direction" },
    ],
    contextPrompt: "Who experiences the problem, what alternatives exist and what have you learned so far? Avoid disclosing trade secrets or personal financial records.",
    boundaries: "This is structured business and idea development, not regulated financial, legal or investment advice. No revenue, funding or commercial success is guaranteed.",
    preparation: [{ title: "Starting a business", href: "/start/business" }, { title: "Bring an idea to life", href: "/start/idea" }, { title: "Run an idea validation experiment", href: "/studio/idea" }],
  },
  {
    id: "organizations",
    title: "Organizational digital development",
    description: "Identify useful digital improvements to how an organization communicates, serves people and operates.",
    audiences: "Companies, schools, churches, nonprofits, associations and other institutions.",
    outcomes: ["Current workflow and capability assessment", "A prioritized improvement and accountable ownership", "A phased pilot, access boundaries and operational handover plan"],
    scope: [
      { id: "assessment", label: "Digital capability assessment" },
      { id: "communications", label: "Public communication and information" },
      { id: "workflow", label: "Internal workflow and record management" },
      { id: "tools", label: "Internal tools and system integration" },
      { id: "handover", label: "Staff training and operational handover" },
    ],
    contextPrompt: "Describe one current workflow, the responsible team and the bottleneck. Do not include personal records, credentials or internal confidential documents.",
    boundaries: "Institutional systems involving children, health, financial or sensitive personal records require separate authorized assessment. No access to an organization's internal systems is implied.",
    preparation: [{ title: "Organizational development roadmap", href: "/start/organization" }, { title: "Improve an organizational workflow", href: "/studio/organization" }],
  },
  {
    id: "guidance",
    title: "Digital skills & technical guidance",
    description: "Identify learning needs and explore guided practice, project feedback and team capability development.",
    audiences: "Individual learners, independent creators, small teams and organizations developing digital skills.",
    outcomes: ["A defined learning objective and appropriate prerequisites", "Practical exercises and project review criteria", "A learning or team enablement plan tailored to the identified need"],
    scope: [
      { id: "learning-plan", label: "Individual learning direction" },
      { id: "project-review", label: "Project or portfolio feedback" },
      { id: "technical-guidance", label: "Technical concepts and project guidance" },
      { id: "team", label: "Team skills or workflow enablement" },
    ],
    contextPrompt: "What can the learner or team already do, what capability should improve, and how could progress be demonstrated?",
    boundaries: "Guidance is subject to availability and scope review. It is not accredited training, a certification, job placement or a promise of employment.",
    preparation: [{ title: "Digital skills roadmap", href: "/start/skills" }, { title: "Learning journeys", href: "/journeys" }, { title: "Develop a portfolio project", href: "/studio/skills" }],
  },
];

export function findProfessionalService(id: string) {
  return professionalServices.find((service) => service.id === id);
}

const serviceByRoadmap: Record<string, string> = {
  business: "business", idea: "business", website: "websites", product: "products", organization: "organizations", skills: "guidance",
};

export function serviceForRoadmap(id: string) {
  return findProfessionalService(serviceByRoadmap[id] ?? "");
}

export const deliveryStages = [
  { title: "Discovery", detail: "Clarify the goal, audience, current situation, constraints and whether the project is suitable.", evidence: "Agreed problem statement and initial requirements." },
  { title: "Scope & quotation", detail: "Define deliverables, exclusions, milestones, dependencies, estimated fees and ongoing costs before any commitment.", evidence: "Reviewed written scope and quotation." },
  { title: "Agreement & preparation", detail: "Confirm responsibilities, authorized access, content ownership, terms and readiness if both parties decide to proceed.", evidence: "Explicit agreement and project readiness checklist." },
  { title: "Delivery & validation", detail: "Work through agreed milestones, review evidence and test the agreed acceptance criteria.", evidence: "Demonstrable deliverables and review records." },
  { title: "Handover & support", detail: "Review documentation, responsibilities, outstanding work and any separately agreed maintenance or support.", evidence: "Handover checklist and acceptance decision." },
] as const;

export const audienceOptions = [
  { id: "business", label: "Business or company" }, { id: "church", label: "Church or faith organization" },
  { id: "school", label: "School or education organization" }, { id: "nonprofit", label: "Nonprofit or association" },
  { id: "founder", label: "Founder or individual" }, { id: "team", label: "Team or other organization" },
] as const;
export const stageOptions = [
  { id: "idea", label: "An initial idea" }, { id: "planning", label: "Requirements or planning underway" },
  { id: "existing", label: "Existing site, product or workflow" }, { id: "ready", label: "Defined scope ready for review" },
] as const;
export const requestOptions = [
  { id: "discovery", label: "Initial discussion" }, { id: "quotation", label: "Scope and quotation request" }, { id: "advisory", label: "Technical or project review" },
] as const;
export const timelineOptions = [
  { id: "unknown", label: "Not yet decided" }, { id: "soon", label: "Within one month" }, { id: "quarter", label: "Within one to three months" },
  { id: "later", label: "More than three months" }, { id: "flexible", label: "Flexible / subject to review" },
] as const;
export const budgetOptions = [
  { id: "undecided", label: "Not decided" }, { id: "range", label: "Initial budget range available" },
  { id: "review", label: "Need a scoped quotation first" },
] as const;

export type ServiceDraft = {
  audience: string;
  stage: string;
  request: string;
  project: string;
  outcome: string;
  context: string;
  scope: readonly string[];
  timeline: string;
  budget: string;
  budgetRange: string;
  acknowledged: boolean;
};

export const draftLimits = { project: 100, outcome: 650, context: 600, budgetRange: 100 } as const;
export const SERVICE_MESSAGE_LIMIT = 4000;

export const emptyServiceDraft: ServiceDraft = {
  audience: "", stage: "", request: "", project: "", outcome: "", context: "", scope: [], timeline: "", budget: "", budgetRange: "", acknowledged: false,
};

type BriefResult = { ok: true; message: string } | { ok: false; errors: string[] };

function labelFor(options: readonly ServiceOption[], id: unknown) {
  return options.find((option) => option.id === id)?.label;
}

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string" || value.length > max) return null;
  if ([...value].some((character) => {
    const code = character.charCodeAt(0);
    return (code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127;
  })) return null;
  return value.trim().replace(/\s+/gu, " ");
}

export function buildServiceBrief(serviceId: string, input: unknown): BriefResult {
  const service = findProfessionalService(serviceId);
  if (!service || !input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: ["Choose a registered service and prepare a valid draft."] };
  const draft = input as Record<string, unknown>;
  const audience = labelFor(audienceOptions, draft.audience);
  const stage = labelFor(stageOptions, draft.stage);
  const request = labelFor(requestOptions, draft.request);
  const timeline = labelFor(timelineOptions, draft.timeline);
  const budget = labelFor(budgetOptions, draft.budget);
  const project = cleanText(draft.project, draftLimits.project);
  const outcome = cleanText(draft.outcome, draftLimits.outcome);
  const context = cleanText(draft.context, draftLimits.context);
  const budgetRange = cleanText(draft.budgetRange, draftLimits.budgetRange);
  const selected = Array.isArray(draft.scope) && draft.scope.length <= service.scope.length && draft.scope.every((id) => service.scope.some((option) => option.id === id)) ? draft.scope : [];
  const scope = service.scope.filter((option) => selected.includes(option.id));
  const errors: string[] = [];
  if (!audience) errors.push("Choose the type of organization or audience.");
  if (!stage) errors.push("Choose the current project stage.");
  if (!request) errors.push("Choose the type of request.");
  if (!project || project.length < 3) errors.push("Enter a short project title (at least 3 characters).");
  if (!outcome || outcome.length < 20) errors.push("Describe the intended outcome in at least 20 characters.");
  if (context === null) errors.push("Keep the context within the allowed length and use plain text.");
  if (!scope.length || scope.length !== selected.length) errors.push("Choose one or more distinct, available scope items.");
  if (!timeline) errors.push("Choose an intended timeline.");
  if (!budget) errors.push("Choose a budget status.");
  if (draft.budget === "range" && (!budgetRange || budgetRange.length < 3)) errors.push("Enter the indicative range and currency, or change your budget status.");
  if (draft.acknowledged !== true) errors.push("Confirm that the brief is non-confidential and does not create a commitment.");
  if (errors.length) return { ok: false, errors };
  const message = [
    "EVANS JEP — Professional project enquiry",
    `Service: ${service.title}`,
    `Request: ${request}`,
    `Project: ${project}`,
    `Organization type: ${audience}`,
    `Current stage: ${stage}`,
    `Intended outcome: ${outcome}`,
    "Requested scope:",
    ...scope.map((option) => `- ${option.label}`),
    `Context: ${context || "Not provided"}`,
    `Requested timing: ${timeline}`,
    `Budget status: ${budget}${draft.budget === "range" ? ` — ${budgetRange}` : ""}`,
    "This is a non-confidential request for discussion and review, not a quotation, agreement, order or authorization to start work.",
    "If suitable, please clarify the requirements, scope, indicative costs, responsibilities and next steps before any commitment.",
  ].join("\n");
  return message.length <= SERVICE_MESSAGE_LIMIT ? { ok: true, message } : { ok: false, errors: ["The draft is too long for correspondence. Shorten the text before reviewing."] };
}

/**
 * A lower-friction, device-local preparation path. The detailed brief keeps its
 * existing strict requirements. Do not infer a title, organization or budget.
 */
export function buildQuickServiceBrief(serviceId: string, input: unknown): BriefResult {
  const service = findProfessionalService(serviceId);
  if (!service || !input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: ["Choose a registered service and prepare a valid draft."] };
  const draft = input as Record<string, unknown>;
  const outcome = cleanText(draft.outcome, draftLimits.outcome);
  const context = cleanText(draft.context, draftLimits.context);
  const timeline = labelFor(timelineOptions, draft.timeline);
  const budget = labelFor(budgetOptions, draft.budget);
  const budgetRange = cleanText(draft.budgetRange, draftLimits.budgetRange);
  const errors: string[] = [];
  const validScope = Array.isArray(draft.scope) && draft.scope.length <= service.scope.length && new Set(draft.scope).size === draft.scope.length && draft.scope.every((id) => service.scope.some((option) => option.id === id));
  const selected = validScope ? (draft.scope as unknown[]) : [];
  if (!outcome || outcome.length < 20) errors.push("Describe the intended outcome in at least 20 characters.");
  if (!timeline) errors.push("Choose an intended timeline.");
  if (!budget) errors.push("Choose a budget status.");
  if (draft.budget === "range" && (!budgetRange || budgetRange.length < 3)) errors.push("Enter the indicative range and currency, or change your budget status.");
  if (!validScope) errors.push("Choose only distinct, available scope items.");
  if (context === null) errors.push("Keep the context within the allowed length and use plain text.");
  if (draft.acknowledged !== true) errors.push("Confirm that the brief is non-confidential and does not create a commitment.");
  if (errors.length) return { ok: false, errors };

  const scope = service.scope.filter((option) => selected.includes(option.id));
  const message = [
    "EVANS JEP — Quick project enquiry",
    `Service: ${service.title}`,
    `Intended outcome: ${outcome}`,
    `Requested timing: ${timeline}`,
    `Budget status: ${budget}${draft.budget === "range" ? ` — ${budgetRange}` : ""}`,
    "Requested scope:",
    ...(scope.length ? scope.map((option) => `- ${option.label}`) : ["To be clarified together"]),
    `Context: ${context || "Not provided"}`,
    "Further details, scope and availability remain subject to review.",
    "This is a non-confidential request for discussion and review, not a quotation, agreement, order or authorization to start work.",
  ].join("\n");
  return message.length <= SERVICE_MESSAGE_LIMIT ? { ok: true, message } : { ok: false, errors: ["The draft is too long for correspondence. Shorten the text before reviewing."] };
}

export function onboardingChecklist(service: ProfessionalService, message: string) {
  return [
    message,
    "",
    "PROJECT READINESS AND DELIVERY CHECKLIST — proposed discussion only",
    "This is a planning aid. No stage implies acceptance, a booked appointment or a paid engagement.",
    ...deliveryStages.map((step) => `[ ] ${step.title}\n    ${step.detail}\n    Expected discussion/output: ${step.evidence}`),
    "",
    `Service-specific boundary: ${service.boundaries}`,
    "Keep this file private. Only share non-confidential information through a verified correspondence channel.",
  ].join("\n\n");
}

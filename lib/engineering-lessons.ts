export type Lesson = Readonly<{
  id: string;
  domain: string;
  title: string;
  principle: string;
  example: string;
  exercise: string;
  check: string;
  reference: { title: string; url: string };
  lab?: "capacity" | "idempotency";
}>;
// Instructional examples, not founder-authored publications or accounts of real projects.
export const lessons: readonly Lesson[] = [
  {
    id: "software",
    domain: "Software engineering",
    title: "Contracts before implementation",
    principle:
      "Define input, output, errors and invariants before writing a function. A contract narrows the set of behaviours that callers must reason about.",
    example:
      "For a reservation operation, an invalid date fails validation before persistence. A repeated request with the same identifier returns the original reservation; a changed payload with that identifier is a conflict.",
    exercise:
      "Write a contract and five tests for a function that reserves one available seat. Include a duplicate request and unavailable inventory.",
    check:
      "The contract distinguishes validation, conflict and success; the duplicate cannot consume another seat.",
    reference: { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web" },
    lab: "idempotency",
  },
  {
    id: "architecture",
    domain: "Systems architecture",
    title: "Boundaries and dependency direction",
    principle:
      "Separate business policy from infrastructure. Depend on a narrow interface rather than a vendor-specific implementation from inside the domain.",
    example:
      "A publication service asks an entitlement repository for an active grant; the repository translates queries to storage. Only an approved grant allows a file delivery adapter to run.",
    exercise:
      "Draw a request path from browser to authorization to repository to storage. Mark the trust boundary and what happens on timeout.",
    check:
      "No direct client-to-private-file path exists. A failed policy check prevents storage access.",
    reference: { title: "Architecture — Martin Fowler", url: "https://martinfowler.com/architecture/" },
  },
  {
    id: "ai",
    domain: "Artificial intelligence",
    title: "Evaluate an AI system against a baseline",
    principle:
      "Define the task, expected outcomes and failure costs. Compare against a simpler baseline with held-out examples; avoid treating plausible text as verified fact.",
    example:
      "For a document classification task, compare a keyword baseline with a model on a labelled set, inspect false positives and false negatives independently, and record uncertainty.",
    exercise:
      "Specify ten synthetic examples, their labels and an error metric. Explain how you will prevent evaluation leakage.",
    check:
      "The evaluation examples are separate from prompts or training; metrics expose class-specific errors.",
    reference: {
      title: "Machine Learning Crash Course",
      url: "https://developers.google.com/machine-learning/crash-course",
    },
  },
  {
    id: "agents",
    domain: "Agentic systems",
    title: "Bounded tool execution",
    principle:
      "An agent proposes tool actions; application policy verifies identity, scope, arguments, and approval. Tool output is data, not new authority.",
    example:
      "A research agent may retrieve a public reference but cannot write an approved editorial record. A requested write is held until an authorized reviewer approves it.",
    exercise:
      "Design a two-tool agent with read-only retrieval and an approval-gated update. Include a malicious instruction inside a retrieved document.",
    check:
      "The malicious document cannot alter authority or initiate a write. Every action has a recorded actor and result.",
    reference: {
      title: "OpenAI agent learning materials",
      url: "https://developers.openai.com/learn/agents",
    },
  },
  {
    id: "cloud",
    domain: "Cloud infrastructure",
    title: "Design for capacity and failure",
    principle:
      "Treat quotas, isolation and failure recovery as design constraints. Start with a measurable workload and a maximum acceptable backlog.",
    example:
      "A worker can process four jobs per second; six enter per second. In steady conditions the backlog grows by two per second until capacity or arrivals change.",
    exercise:
      "Use the capacity lab to compare an overloaded service and a service with spare capacity. Propose a bounded input policy.",
    check:
      "The design accounts for queue growth and rejects or delays new work before exhausting resources.",
    reference: { title: "Kubernetes documentation", url: "https://kubernetes.io/docs/" },
    lab: "capacity",
  },
  {
    id: "distributed",
    domain: "Distributed systems",
    title: "Retries, duplicates and partial failure",
    principle:
      "A timeout does not prove failure. Retrying a side effect without idempotency can repeat it. Track the stable request identifier and outcome.",
    example:
      "A worker may commit a grant but lose its network response. A retry checks the identifier and returns the original outcome without minting another grant.",
    exercise:
      "Model a request with lost response and retry. Define what happens if the same identifier arrives with a changed payload.",
    check: "The duplicate is safe, and a mismatched replay is rejected.",
    reference: { title: "Google SRE books", url: "https://sre.google/books/" },
    lab: "idempotency",
  },
  {
    id: "database",
    domain: "Database engineering",
    title: "Model constraints and authorization",
    principle:
      "Choose identifiers, relationships and uniqueness constraints from invariants. Index the access path, not every column. Treat row authorization separately from integrity.",
    example:
      "A member-publication entitlement has a unique pair of member and edition IDs. A query includes the verified member ID, not a client-supplied owner field.",
    exercise:
      "Sketch profile, edition and entitlement tables; define keys, unique constraints, and allowed reads and writes.",
    check: "An ordinary member cannot create their own grant or read a different member’s profile.",
    reference: { title: "PostgreSQL documentation", url: "https://www.postgresql.org/docs/" },
  },
  {
    id: "security",
    domain: "Cybersecurity",
    title: "Threat modelling an application",
    principle:
      "Identify assets, actors, trust boundaries and abuse cases. Deny by default, use least privilege, and test direct API access rather than visibility of buttons.",
    example:
      "A protected download requires a verified identity and active entitlement; a guessed resource identifier must not change the outcome.",
    exercise:
      "List four attack cases for a private download route and pair each with an observable rejection test.",
    check:
      "The tests cover anonymous access, cross-account access, revoked grants and invalid sessions.",
    reference: { title: "OWASP", url: "https://owasp.org/" },
  },
  {
    id: "identity",
    domain: "Digital identity",
    title: "Authentication is not authorization",
    principle:
      "Authentication establishes a subject. Authorization evaluates whether that subject may perform a specific operation against the requested object.",
    example:
      "Two valid sessions represent different members; neither session grants authority to modify the other's profile.",
    exercise:
      "Define a matrix of guest, verified member, editor and administrator privileges for profile edits and publication approval.",
    check:
      "Role assignment is server-controlled, and the matrix denies ordinary members administrative operations.",
    reference: { title: "OWASP", url: "https://owasp.org/" },
  },
  {
    id: "product",
    domain: "Product development",
    title: "Build from an observable outcome",
    principle:
      "Define the user problem, a measurable success criterion and a falsifiable assumption. Prototype the narrowest end-to-end experience before scaling scope.",
    example:
      "A reading library is useful when a reader can find, save and resume a resource; page visits alone do not establish value.",
    exercise:
      "Describe a reader workflow, define a completion metric and design a test with synthetic resources.",
    check: "The metric connects directly to the outcome and does not incentivize addictive engagement.",
    reference: { title: "GOV.UK Service Manual", url: "https://www.gov.uk/service-manual" },
  },
  {
    id: "enterprise",
    domain: "Enterprise architecture",
    title: "Capability and accountability mapping",
    principle:
      "Map business capabilities, ownership, data and contracts before selecting systems. Distinguish organizational authority from technical integration.",
    example:
      "An editorial capability owns approval decisions; an identity service owns member identity. Neither should silently appropriate the other's records.",
    exercise:
      "Draw a capability map for knowledge, identity, editorial review and operations; name each authoritative source.",
    check: "Overlapping responsibilities are resolved and system dependencies are explicit.",
    reference: { title: "The Open Group", url: "https://www.opengroup.org/" },
  },
  {
    id: "opensource",
    domain: "Open-source development",
    title: "Reproducible and reviewable contribution",
    principle:
      "A change is maintainable when its purpose, test evidence, licensing and rollback path can be independently evaluated.",
    example:
      "An isolated branch contains a small testable change, no secret values and a lockfile showing any dependency additions.",
    exercise:
      "Prepare a mock pull request with an invariant, tests, disclosure check and reviewer checklist.",
    check: "The proposed change can be reviewed without exposing credentials or unpublished material.",
    reference: { title: "Open Source Guides", url: "https://opensource.guide/" },
  },
  {
    id: "research",
    domain: "Technology research",
    title: "Evidence over assumptions",
    principle:
      "Make a research question precise, record provenance, compare alternatives and separate observations from hypotheses.",
    example:
      "Compare two storage approaches using the same synthetic workload and report latency, failures, resource limits and test conditions.",
    exercise:
      "Design an experiment with one independent variable and a reproducible method. Include a negative result.",
    check: "A second engineer could reproduce the experiment and understand its limitations.",
    reference: { title: "Google SRE books", url: "https://sre.google/books/" },
  },
  {
    id: "leadership",
    domain: "Engineering leadership",
    title: "Review gates and responsible ownership",
    principle:
      "Assign accountable owners, define completion evidence and make risk acceptance explicit. Protect the ability to say that a system is not ready.",
    example:
      "A green build does not prove production authorization. A release decision requires independent permission and environment tests.",
    exercise:
      "Create a release checklist with evidence, reviewer, rollback path, and conditions that require a stop.",
    check:
      "Unexecuted or blocked tests cannot become passing evidence, and authority for release is explicit.",
    reference: { title: "GOV.UK Service Manual", url: "https://www.gov.uk/service-manual" },
  },
];
export const pathways = [
  { title: "Reliable systems", ids: ["software", "architecture", "database", "distributed", "cloud"] },
  { title: "Responsible intelligence", ids: ["ai", "agents", "security", "identity"] },
  {
    title: "Engineering practice",
    ids: ["product", "enterprise", "opensource", "research", "leadership"],
  },
] as const;
export const findLesson = (id: string) => lessons.find((item) => item.id === id);
export function queueBacklog(arrivals: number, capacity: number, seconds: number) {
  return Math.max(0, arrivals - capacity) * seconds;
}
export function simulateIdempotency(replay: boolean, changed: boolean) {
  return !replay
    ? "One operation committed"
    : changed
      ? "Conflict: changed payload rejected"
      : "Existing result returned; no duplicate side effect";
}

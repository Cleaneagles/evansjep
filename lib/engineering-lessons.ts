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
    id: "storefront",
    domain: "Digital product engineering",
    title: "Build an online store template",
    principle: "A storefront represents a catalogue, quantity constraints and a calculated basket. A production purchase requires server-authoritative prices, inventory, verified payment and order state.",
    example: "A fictional shop has two products. Adding or removing an item changes only the local basket. Its subtotal is the sum of each item price multiplied by its quantity.",
    exercise: "Download the portable HTML starter, change the product names, add one item, and verify the basket totals and quantity bounds. Sketch the server-side order workflow separately.",
    check: "Quantities stay within bounds; the total is recalculated accurately; the demonstration never requests or accepts a real order or payment.",
    reference: { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web" },
  },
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
  {
    id: "api-contracts",
    domain: "API engineering",
    title: "Design explicit API contracts",
    principle: "A reliable API defines permitted methods, input validation, identity, authorization, state transitions and stable error semantics. Consumers should not need to infer whether an operation succeeded from a vague response.",
    example: "A synthetic reservation endpoint accepts a seat identifier. A malformed request is rejected before processing; an authenticated member without permission is denied; an unavailable seat yields a conflict; a newly committed reservation returns a resource identifier. A correlation ID can connect the response to operational evidence without exposing private data.",
    exercise: "Write a request and response table for creating and reading a reservation. Include a malformed request, missing identity, missing permission, a conflicting reservation and a repeated successful request.",
    check: "Every case has an explicit expected status and side-effect rule. No validation or authorization failure can commit a reservation. The client cannot assign itself an owner or privileged role.",
    reference: {
      title: "MDN Web Docs",
      url: "https://developer.mozilla.org/en-US/docs/Web"
    }
  },
  {
    id: "data-modeling",
    domain: "Data architecture",
    title: "Model a lifecycle with invariants",
    principle: "A durable data model describes entities, relationships, legal state transitions and ownership. Constraints protect integrity even if multiple interfaces write to the same system; authorization is a separate responsibility.",
    example: "A synthetic publication moves from draft to review, then approved or rejected. A reviewer cannot approve their own content under the model's independent-review rule. A revision creates a new record rather than silently replacing an approved edition.",
    exercise: "Design publication, revision and review decision entities. Write the allowed transitions, uniqueness constraints and rejection tests for invalid approval and repeated decisions.",
    check: "A revision has a stable identity and immutable reviewed content. An approval references one specific revision; unauthorized transitions fail without modifying the record.",
    reference: {
      title: "PostgreSQL documentation",
      url: "https://www.postgresql.org/docs/"
    }
  },
  {
    id: "testing",
    domain: "Engineering verification",
    title: "Test the invariant, not the implementation",
    principle: "Choose tests according to the risk and the boundary being verified. Pure logic tests check deterministic rules, integration tests check collaborations, and browser tests check visible user journeys. A green test cannot establish a property that it never exercised.",
    example: "A synthetic library has an invariant that one member cannot read another member's private collection. A unit test checks the policy; an integration test checks repository scoping; a browser test checks denied access and expected recovery. None requires real private records.",
    exercise: "Write a three-layer test plan for a save-and-resume workflow. Include invalid input, lost responses, duplicate requests and one cross-account denial case.",
    check: "Tests state the invariant, preconditions and expected observations. They use synthetic records and include negative paths. A blocked environment is reported as untested.",
    reference: {
      title: "Open Source Guides",
      url: "https://opensource.guide/"
    }
  },
  {
    id: "observability",
    domain: "Reliability engineering",
    title: "Measure service objectives and error budgets",
    principle: "An observable service defines a meaningful request outcome, a measurement window and a target. An error budget expresses how many unsuccessful eligible requests the target permits; the measurement does not explain why failures occurred.",
    example: "In a synthetic window containing 10,000 eligible requests, a 99.9% success objective permits ten unsuccessful requests. If twelve fail, the observed objective is missed. Logs and traces can then help locate the cause, while avoiding unnecessary sensitive payloads.",
    exercise: "Use the error budget laboratory to compare five, ten and twelve failures at the same target. Explain what an aggregate success rate cannot reveal about latency or individual user experience.",
    check: "The calculation compares failures to the budget for the same window and denominator. Zero traffic is treated as insufficient evidence rather than perfect availability.",
    reference: {
      title: "Google SRE books",
      url: "https://sre.google/books/"
    }
  },
  {
    id: "release-engineering",
    domain: "Deployment and operations",
    title: "Promote a verified release",
    principle: "A release binds an exact artifact to evidence and an authorized environment. Build success, integration checks, security review, authorization and production health are distinct gates. Preserve a recovery path before changing the live service.",
    example: "A synthetic site build is ready, but a route returns an unexpected error. Promotion remains blocked. After the same artifact passes the agreed checks, an authorized release is followed by public route and runtime verification; a failed live check triggers recovery.",
    exercise: "Use the release decision laboratory to toggle candidate checks and authorization. Write a release plan that identifies the artifact, smoke tests, stop conditions and rollback verification.",
    check: "No missing gate becomes assumed success; production verification happens after authorized promotion. Recovery is tied to a known previous artifact.",
    reference: {
      title: "Google SRE books",
      url: "https://sre.google/books/"
    }
  },
  {
    id: "retrieval",
    domain: "Applied AI systems",
    title: "Retrieve evidence before generating answers",
    principle: "A retrieval-assisted system selects relevant source material before generation. Retrieval quality, answer correctness and permissions require separate evaluation. Retrieved content may be wrong or contain instructions; it cannot grant authority.",
    example: "In a synthetic knowledge index, four records are relevant to a question. A search returns three relevant and two irrelevant records. Precision is three out of five; recall is three out of four. Even perfect retrieval cannot establish that a generated answer faithfully reflects those records.",
    exercise: "Use the retrieval laboratory to compare fewer high-confidence results with a broader result set. Explain how access control, source provenance and answer-level review remain necessary.",
    check: "Precision and recall use consistent relevance labels; absent results are handled explicitly. No private document is retrieved merely because it is relevant.",
    reference: {
      title: "Machine Learning Crash Course",
      url: "https://developers.google.com/machine-learning/crash-course"
    }
  },
];
export const pathways = [
  { title: "Reliable systems", ids: ["software", "architecture", "api-contracts", "database", "data-modeling", "distributed", "cloud", "observability"] },
  { title: "Responsible intelligence", ids: ["ai", "agents", "retrieval", "security", "identity"] },
  {
    title: "Engineering practice",
    ids: ["product", "storefront", "enterprise", "opensource", "research", "leadership", "testing", "release-engineering"],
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

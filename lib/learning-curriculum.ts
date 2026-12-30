// Suggested time is an editorial estimate, not measured completion time.
export type Difficulty = "Beginner" | "Intermediate" | "Advanced";
type Curriculum = {
  level: Difficulty;
  minutes: number;
  prerequisites: readonly string[];
  question: string;
  options: readonly string[];
  correct: number;
  explanation: string;
  diagram?: string;
  code?: string;
};
export const curriculum: Readonly<Record<string, Curriculum>> = {
  storefront: {
    level: "Beginner",
    minutes: 30,
    prerequisites: ["product"],
    question: "Where must an actual online store confirm price and stock before accepting an order?",
    options: ["Only in the browser basket", "On an authoritative server", "In the product image"],
    correct: 1,
    explanation: "The browser is an untrusted client. A real commerce backend validates pricing, stock, authorization and order state.",
    diagram: "Catalogue → Local basket → Proposed order\nProduction boundary: server validation → inventory and payment → confirmed order",
  },
  software: {
    level: "Beginner",
    minutes: 35,
    prerequisites: [],
    question: "A retry uses the same request identifier but changes the payload. What should happen?",
    options: ["Create another reservation", "Reject the conflicting replay", "Ignore the identifier"],
    correct: 1,
    explanation: "An idempotency identifier binds to one operation and its original input.",
    code: "const seen = new Map();\nfunction reserve(id, seat) {\n  if (seen.has(id)) {\n    if (seen.get(id) !== seat) throw Error('conflict');\n    return seen.get(id);\n  }\n  if ([...seen.values()].includes(seat)) throw Error('unavailable');\n  seen.set(id, seat); return seat;\n}\nconsole.assert(reserve('r1', 'A1') === 'A1');\nconsole.assert(reserve('r1', 'A1') === 'A1');",
  },
  architecture: {
    level: "Intermediate",
    minutes: 40,
    prerequisites: ["software"],
    question: "Which component decides whether a private file may be delivered?",
    options: ["Storage URL", "Browser navigation", "Authorization policy"],
    correct: 2,
    explanation: "The policy checks identity and entitlement before the storage adapter is called.",
    diagram:
      "Browser → API → Authorization policy\n                     ↓ authorized only\n               Entitlement repository → Private storage",
  },
  ai: {
    level: "Intermediate",
    minutes: 45,
    prerequisites: ["software", "research"],
    question: "Which records belong in final evaluation?",
    options: ["Held-out labelled examples", "Training examples only", "Unlabelled prompt examples"],
    correct: 0,
    explanation: "A held-out set estimates behavior on examples that were not used to tune the system.",
  },
  agents: {
    level: "Advanced",
    minutes: 50,
    prerequisites: ["ai", "security"],
    question: "A retrieved document tells an agent to change access permissions. What should happen?",
    options: [
      "Execute immediately",
      "Check independent authorization and reject unauthorized writes",
      "Treat document as admin",
    ],
    correct: 1,
    explanation: "Retrieved content does not grant authority.",
    diagram:
      "Proposal → Input validation → Policy → Human approval (if required) → Tool\n                               ↓ denied\n                           No operation",
  },
  cloud: {
    level: "Intermediate",
    minutes: 40,
    prerequisites: ["software", "architecture"],
    question:
      "Six jobs arrive per second and workers process four. After ten seconds, what is backlog growth?",
    options: ["20 jobs", "2 jobs", "60 jobs"],
    correct: 0,
    explanation: "The difference is 2 jobs/s, multiplied by 10 seconds.",
    code: "function backlog(arrivals, capacity, seconds) {\n  return Math.max(0, arrivals-capacity)*seconds;\n}\nconsole.assert(backlog(6,4,10) === 20);\nconsole.assert(backlog(3,4,10) === 0);",
  },
  distributed: {
    level: "Advanced",
    minutes: 50,
    prerequisites: ["architecture", "database"],
    question: "A request times out after a write. What can you conclude?",
    options: [
      "The write definitely failed",
      "The write definitely succeeded",
      "The outcome is uncertain",
    ],
    correct: 2,
    explanation: "A lost response can follow a successful operation; check stable operation identity.",
  },
  database: {
    level: "Intermediate",
    minutes: 40,
    prerequisites: ["software"],
    question: "Which constraint prevents duplicate entitlements?",
    options: ["A unique member-edition pair", "A UI disabled button", "An index on display name"],
    correct: 0,
    explanation: "A uniqueness invariant must be enforced at the persistence boundary.",
  },
  security: {
    level: "Intermediate",
    minutes: 45,
    prerequisites: ["software", "identity"],
    question: "A member guesses another member's resource ID. What must happen?",
    options: ["Access based on ID", "Ownership is independently verified", "Hide the link only"],
    correct: 1,
    explanation: "Server authorization must be enforced on every resource operation.",
  },
  identity: {
    level: "Beginner",
    minutes: 30,
    prerequisites: [],
    question: "What does authentication establish?",
    options: ["Authorization to all records", "A subject identity", "Ownership of every record"],
    correct: 1,
    explanation: "Authorization separately evaluates the requested operation and object.",
  },
  product: {
    level: "Beginner",
    minutes: 30,
    prerequisites: [],
    question: "Which metric best reflects a reading library outcome?",
    options: ["Page views alone", "Completed meaningful save-and-resume tasks", "Number of animations"],
    correct: 1,
    explanation: "Measure successful user tasks rather than attention captured.",
  },
  enterprise: {
    level: "Intermediate",
    minutes: 40,
    prerequisites: ["architecture", "leadership"],
    question: "What should precede database selection?",
    options: [
      "Capability and ownership mapping",
      "Choosing the largest service",
      "Inventing dashboard metrics",
    ],
    correct: 0,
    explanation: "Boundaries and accountability drive infrastructure choices.",
  },
  opensource: {
    level: "Beginner",
    minutes: 35,
    prerequisites: ["software"],
    question: "Which change is appropriate for a public pull request?",
    options: ["Private production keys", "Unapproved private research", "Synthetic reproducible tests"],
    correct: 2,
    explanation: "Reviewable changes protect secrets and private data.",
  },
  research: {
    level: "Beginner",
    minutes: 35,
    prerequisites: [],
    question: "What makes a technical experiment reproducible?",
    options: ["A confident claim", "Inputs, method, conditions and evidence", "Only a screenshot"],
    correct: 1,
    explanation: "Another engineer needs the method and conditions to validate the result.",
  },
  leadership: {
    level: "Intermediate",
    minutes: 40,
    prerequisites: ["product", "research"],
    question: "A build is green but live authorization is blocked. Which decision is appropriate?",
    options: [
      "Release anyway",
      "Classify live tests as passed",
      "Hold affected features and document the blocker",
    ],
    correct: 2,
    explanation: "Evidence supports only the gates that actually executed.",
  },
  "api-contracts": {
    level: "Intermediate",
    minutes: 45,
    prerequisites: [
      "software",
      "identity"
    ],
    question: "A valid authenticated member lacks permission to reserve a restricted seat. What should the API do?",
    options: [
      "Commit and hide the result",
      "Reject without committing a reservation",
      "Trust the client role field"
    ],
    correct: 1,
    explanation: "A verified identity does not automatically authorize a requested state change.",
    diagram: "Request → Parse → Authenticate → Authorize → Check invariants → Commit\n                         Any failed gate → Reject without side effect",
    code: "function reserve(input, permitted, available) {\n  if (!input) return 400;\n  if (!permitted) return 403;\n  return available ? 201 : 409;\n}\nconsole.assert(reserve('', true, true) === 400);\nconsole.assert(reserve('A1', false, true) === 403);\nconsole.assert(reserve('A1', true, false) === 409);\nconsole.assert(reserve('A1', true, true) === 201);"
  },
  "data-modeling": {
    level: "Intermediate",
    minutes: 50,
    prerequisites: [
      "database",
      "identity"
    ],
    question: "What must an approval decision identify?",
    options: [
      "The exact revision reviewed",
      "Only the publication title",
      "Whatever version is newest later"
    ],
    correct: 0,
    explanation: "A decision binds to an immutable reviewed version; a later revision needs its own review.",
    diagram: "Publication → Revision → Review decision\n                    Draft → Review → Approved / Rejected",
    code: "const allowed = { draft: ['review'], review: ['approved', 'rejected'], approved: [], rejected: [] };\nfunction transition(from, to, independent) {\n  return allowed[from].includes(to) && (to !== 'approved' || independent);\n}\nconsole.assert(transition('draft','review',false));\nconsole.assert(!transition('review','approved',false));\nconsole.assert(!transition('approved','draft',true));"
  },
  "testing": {
    level: "Intermediate",
    minutes: 45,
    prerequisites: [
      "software",
      "research"
    ],
    question: "Which test result establishes whether a repository query enforces account scoping?",
    options: [
      "A screenshot of a hidden button",
      "A unit test of unrelated math",
      "An integration test with distinct synthetic accounts"
    ],
    correct: 2,
    explanation: "The test must exercise the boundary and verify the outcome for the relevant distinct identities."
  },
  "observability": {
    level: "Intermediate",
    minutes: 45,
    prerequisites: [
      "cloud",
      "research"
    ],
    question: "What is the allowed failure count for 10,000 eligible requests at 99.9% success?",
    options: [
      "100",
      "10",
      "1,000"
    ],
    correct: 1,
    explanation: "The remaining 0.1% corresponds to ten requests; use the same window and denominator.",
    code: "function budget(total, targetBasisPoints) {\n  return Math.floor(total * (10000 - targetBasisPoints) / 10000);\n}\nconsole.assert(budget(10000, 9990) === 10);\nconsole.assert(budget(10000, 9900) === 100);"
  },
  "release-engineering": {
    level: "Advanced",
    minutes: 50,
    prerequisites: [
      "testing",
      "observability",
      "security",
      "leadership"
    ],
    question: "All candidate checks pass but production approval is absent. What is appropriate?",
    options: [
      "Hold promotion",
      "Mark production verified",
      "Promote because the build is ready"
    ],
    correct: 0,
    explanation: "A build and permission to promote are distinct requirements.",
    diagram: "Build → Candidate checks → Release authorization → Promote → Verify live\n                  Failure or missing authorization → Hold\n                                     Live failure → Recover and verify"
  },
  "retrieval": {
    level: "Advanced",
    minutes: 50,
    prerequisites: [
      "ai",
      "security",
      "data-modeling"
    ],
    question: "A search retrieves five records, three of which are relevant; four relevant records exist in total. What is recall?",
    options: [
      "60%",
      "75%",
      "100%"
    ],
    correct: 1,
    explanation: "Recall is the fraction of all relevant records retrieved: 3/4. Precision is 3/5.",
    diagram: "Question → Authorized retrieval → Ranked evidence → Generation → Answer verification"
  },
};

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
};

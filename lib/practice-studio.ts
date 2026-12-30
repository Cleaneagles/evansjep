export type StudioField = { id: string; label: string; prompt: string; example: string };
export type StudioProject = {
  id: string;
  title: string;
  description: string;
  outcome: string;
  minutes: number;
  scenario: string;
  steps: readonly { title: string; instruction: string }[];
  fields: readonly StudioField[];
  review: readonly string[];
  question: { prompt: string; options: readonly string[]; correct: number; explanation: string };
  resources: readonly { title: string; href: string }[];
};

export const studioProjects: readonly StudioProject[] = [
  {
    id: "skills", title: "Develop a digital skills portfolio",
    description: "Move from watching lessons to demonstrating an independently built solution.",
    outcome: "A focused learning plan and a portfolio project specification.", minutes: 45,
    scenario: "A school club needs a simple system to record event registrations. Instead of learning every technology at once, a beginner selects one small feature: validate a registration and show a confirmation. Use fictional records only.",
    steps: [
      { title: "Choose one capability", instruction: "Identify an outcome you can demonstrate: for example, writing a function that checks a registration. List the skills you already have and the one missing skill that matters most." },
      { title: "Study, then reproduce", instruction: "Work through the software-foundations lesson. Reproduce the example without copying it blindly. Explain its inputs, outputs and edge cases aloud or in writing." },
      { title: "Build and test", instruction: "Create a tiny project using synthetic data. Try a valid input, an empty input and an invalid input. Record what happened and one thing you would improve." },
    ],
    fields: [
      { id: "capability", label: "Capability to demonstrate", prompt: "Describe one specific task you want to perform independently.", example: "Validate a registration form and display a clear result." },
      { id: "schedule", label: "Learning sequence and schedule", prompt: "Choose prerequisite concepts, lessons and a realistic practice schedule.", example: "Study inputs and outputs; practice validation; test edge cases in three short sessions." },
      { id: "project", label: "Portfolio project", prompt: "Describe the small deliverable and how someone can try it with fictional data.", example: "A local registration validator with three example inputs and instructions." },
      { id: "evidence", label: "Evidence and reflection", prompt: "State the tests you will run and what you will record about your learning.", example: "Record results for accepted, empty and invalid email formats; explain one limitation." },
    ],
    review: ["The capability is observable rather than a vague topic.", "The project uses fictional data and is small enough to finish.", "The plan includes independent practice and at least three tests."],
    question: { prompt: "Which evidence best demonstrates a newly learned programming skill?", options: ["A list of videos watched", "A small working feature with explained tests and limitations", "A screenshot of a completed lesson"], correct: 1, explanation: "A working feature with explained behavior provides evidence of applied understanding; time spent watching is not the same as capability." },
    resources: [{ title: "Software foundations", href: "/engineering/software" }, { title: "Testing and evidence", href: "/engineering/testing" }, { title: "Structured learning journeys", href: "/journeys" }],
  },
  {
    id: "business", title: "Validate a business offer",
    description: "Define an offer, investigate demand and test simple unit economics before a launch.",
    outcome: "A one-page opportunity brief and a small validation experiment.", minutes: 50,
    scenario: "Imagine a small printing service. A student association might pay for event posters, but demand, costs and delivery time are still assumptions. A limited test with a few prospective customers can reveal whether the offer is worth pursuing. The calculator below uses hypothetical numbers, not market prices.",
    steps: [
      { title: "Identify the customer and alternative", instruction: "Name the people who experience the problem. Compare at least two alternatives they use today. Ask open-ended questions about actual recent behavior, rather than whether they like your idea." },
      { title: "Define the offer and cost structure", instruction: "Describe what is included, what counts as one sale, how delivery works and the costs that change per sale. Use the calculator with estimated numbers and note which inputs need quotations or evidence." },
      { title: "Design a small, reversible test", instruction: "Choose a test such as interviews or a non-binding interest form. Set a measurable success threshold, an upper spending limit and a decision date. Avoid accepting orders before delivery capability is confirmed." },
    ],
    fields: [
      { id: "customer", label: "Customer and problem", prompt: "Who has the problem, how often does it arise and what have you actually observed?", example: "Student associations need dependable event posters; interview three organizers about their last event." },
      { id: "offer", label: "Offer and alternatives", prompt: "Describe what you would provide, what customers use now and why they might switch.", example: "A basic poster design and print bundle; compare a local print shop and self-service design." },
      { id: "economics", label: "Assumptions and costs", prompt: "Identify the price, variable and fixed costs, and what must be verified before spending.", example: "Request printing and delivery quotations; use hypothetical numbers only until confirmed." },
      { id: "experiment", label: "Validation and decision rule", prompt: "Set a small test, an observation, the threshold for continuing and a review date.", example: "Speak with five organizers; continue only if three describe a repeated problem and request a follow-up quote." },
    ],
    review: ["Observed behavior and assumptions are clearly separated.", "Price, variable cost and fixed cost use the same unit and currency.", "The experiment has a decision rule and limited exposure."],
    question: { prompt: "What is the strongest early evidence that an offer may solve a real problem?", options: ["Many people like the social post", "A competitor has a large social following", "Relevant customers describe a recent problem and agree to a concrete follow-up"], correct: 2, explanation: "Behavior connected to the problem is more informative than generic enthusiasm. It still does not guarantee future sales." },
    resources: [{ title: "Define a measurable product outcome", href: "/engineering/product" }, { title: "Investigate with evidence", href: "/engineering/research" }, { title: "Business collaboration pathway", href: "/collaboration/business" }],
  },
  {
    id: "website", title: "Create a website project brief",
    description: "Plan the pages, visitor actions and acceptance tests for a business, church, school or organization.",
    outcome: "A prioritized website brief suitable for an initial technical discussion.", minutes: 45,
    scenario: "A fictional community school needs families to find admission information, office hours and the correct enquiry channel. The first release should answer those needs clearly without collecting children's information. A parent must be able to complete the main task on a small phone.",
    steps: [
      { title: "Map users and their tasks", instruction: "Choose the organization and two audiences. Describe the most important action for each audience and the information required to complete it." },
      { title: "Specify the first release", instruction: "List essential pages and features. Separate must-have information from optional enhancements. Assign responsibility for content, image rights, accessibility, domain and updates." },
      { title: "Write acceptance criteria", instruction: "For each core action, describe the starting point, successful outcome and a failure case. Include mobile navigation, keyboard access, contact details and privacy boundaries." },
    ],
    fields: [
      { id: "audiences", label: "Organization, audiences and purpose", prompt: "State the organization type and what visitors should be able to do.", example: "A fictional school; parents find admissions information and staff update announcements." },
      { id: "pages", label: "Essential pages and features", prompt: "List the first-release pages and one later enhancement.", example: "Home, About, Admissions, Calendar, Contact; later add a news archive." },
      { id: "constraints", label: "Content, responsibilities and constraints", prompt: "Describe who supplies approved content, maintains it and decides what data is collected.", example: "Office approves page copy and images; no student-record collection; staff update dates monthly." },
      { id: "acceptance", label: "Acceptance tests", prompt: "Provide three observable tests, including a mobile visitor journey and an accessibility check.", example: "Find admissions from Home on a phone; navigate by keyboard; ensure contact details match the approved record." },
    ],
    review: ["Core visitor actions are named before features.", "Launch requirements are separated from later enhancements.", "The brief addresses content ownership, privacy and accessible mobile use."],
    question: { prompt: "What should guide the first version of an organization website?", options: ["The most important visitor tasks and verified content", "The number of animation effects", "Every feature available in a competitor's site"], correct: 0, explanation: "Start with useful visitor outcomes. Visual quality and motion support those outcomes; they do not replace them." },
    resources: [{ title: "Architecture and boundaries", href: "/engineering/architecture" }, { title: "Software contracts", href: "/engineering/software" }, { title: "Engineering collaboration", href: "/collaboration/engineering" }],
  },
  {
    id: "idea", title: "Run an idea validation experiment",
    description: "Turn an emerging idea into a testable hypothesis rather than a premature full build.",
    outcome: "A hypothesis, experiment design and evidence-based decision criteria.", minutes: 35,
    scenario: "Imagine a tool that helps volunteers discover open shifts. The assumption is that schedule discovery—not availability or lack of volunteers—is the main problem. A paper prototype and a few conversations may expose a different problem.",
    steps: [
      { title: "Describe the problem separately", instruction: "Write one sentence about the user's current experience without naming your proposed solution. Record what is known and what is assumed." },
      { title: "Choose the riskiest assumption", instruction: "Select a claim that would undermine the idea if false. Turn it into a hypothesis that can be contradicted by an observation." },
      { title: "Plan an experiment and decision", instruction: "Describe a minimal, consent-based test. Decide in advance what would support or challenge your hypothesis. Record limitations and identify what to change if the test fails." },
    ],
    fields: [
      { id: "problem", label: "Problem and intended user", prompt: "Describe the current problem without describing a solution.", example: "Volunteer coordinators lose time resolving unfilled shifts; the cause is not yet known." },
      { id: "hypothesis", label: "Riskiest testable assumption", prompt: "State a claim you can investigate and an observation that could challenge it.", example: "If discovery is the issue, volunteers can find a usable shift faster in a simple mock-up." },
      { id: "test", label: "Experiment and measure", prompt: "Describe the minimal test, participant consent and what is measured.", example: "Ask five consenting adult volunteers to locate a fictional shift on a paper mock-up; note time and confusion." },
      { id: "decision", label: "Decision and limitations", prompt: "Define what means continue, revise or stop; include limits of a small sample.", example: "Continue if most can find it unaided; revise if availability is the actual issue. Small sample is not representative." },
    ],
    review: ["The problem is expressed independently of the solution.", "The hypothesis can be disproved.", "The experiment is small, consent-based and includes explicit decision rules."],
    question: { prompt: "What makes an idea-validation experiment useful?", options: ["It makes the founder's idea appear impressive", "It can gather evidence that contradicts a key assumption", "It requires building the entire product first"], correct: 1, explanation: "A useful experiment can reveal that an assumption is wrong, helping you revise before committing resources." },
    resources: [{ title: "Research methods", href: "/engineering/research" }, { title: "Open research inquiries", href: "/research" }, { title: "Discuss an idea", href: "/collaboration/ideas" }],
  },
  {
    id: "product", title: "Design a testable digital product",
    description: "Develop a user flow, data boundary and vertical-slice acceptance plan.",
    outcome: "A minimal product specification, architecture sketch and test plan.", minutes: 60,
    scenario: "A fictional repair service needs a request tracker so staff can see whether an enquiry is new, in progress or resolved. The smallest useful slice takes a fictional request from creation to authorized status update. No real customer records are necessary.",
    steps: [
      { title: "Specify an observable outcome", instruction: "Describe the user, problem and intended outcome. Draw the smallest end-to-end flow from input to useful result. Identify capabilities that can wait." },
      { title: "Define the architecture and data boundaries", instruction: "Separate the interface, service logic and data store. Identify who may read and update each record, input validation, error handling and retention assumptions." },
      { title: "Design tests before expansion", instruction: "Specify a valid journey, an unauthorized attempt and invalid input. Explain how you would detect failure, restore service and use evidence to revise scope." },
    ],
    fields: [
      { id: "outcome", label: "User and measurable outcome", prompt: "State who the product serves and what observable result it improves.", example: "Repair staff can determine the current status of a fictional request without searching chat messages." },
      { id: "flow", label: "Core user journey and scope", prompt: "Describe the smallest useful sequence and what will not be built yet.", example: "Create request, view assigned request, update status; exclude payment and live customer communication." },
      { id: "architecture", label: "Components and access boundaries", prompt: "Identify interfaces, logic, data, actors and sensitive-data boundaries.", example: "UI → validated service → request store; only assigned staff may update; use synthetic data." },
      { id: "tests", label: "Acceptance and failure cases", prompt: "Write success, invalid-input, unauthorized-access and recovery tests.", example: "Valid request saved; empty title rejected; unauthorized update denied; failed update shows retry without duplicate." },
    ],
    review: ["One end-to-end outcome is feasible and observable.", "Access rules and failure cases are described before technology selection.", "Acceptance tests include valid, invalid and unauthorized actions."],
    question: { prompt: "Which prototype best tests the repair tracker concept?", options: ["A complete visual dashboard with no working data flow", "A list of chosen technology brands", "One synthetic request created, viewed and updated with access checks"], correct: 2, explanation: "A thin, end-to-end vertical slice tests the core behavior and important boundaries instead of merely proving that individual screens exist." },
    resources: [{ title: "Product foundations", href: "/engineering/product" }, { title: "System architecture", href: "/engineering/architecture" }, { title: "API contracts", href: "/engineering/api-contracts" }, { title: "Testing and evidence", href: "/engineering/testing" }],
  },
  {
    id: "organization", title: "Improve an organizational workflow",
    description: "Identify a practical digital improvement for a company, church, school or nonprofit.",
    outcome: "A current-state map, prioritized improvement and operational handover plan.", minutes: 45,
    scenario: "A fictional community organization handles room bookings through several chats and paper notes. Bookings occasionally conflict. The goal is one reliable record and a clear approval responsibility, not a large platform for every department.",
    steps: [
      { title: "Understand the current workflow", instruction: "Map the trigger, people, tools, handoffs and completed result. Ask where duplication, delays or errors occur and distinguish observations from guesses." },
      { title: "Choose a manageable improvement", instruction: "Compare two possible interventions by benefit, effort and operational risk. Pick one that improves a specific task, identify an accountable owner and document who needs access." },
      { title: "Plan a pilot and handover", instruction: "Describe a synthetic pilot, success measure, support responsibility, fallback and review date. Identify required approvals and how staff will learn to operate the change." },
    ],
    fields: [
      { id: "current", label: "Current workflow and evidence", prompt: "Map the steps, owner and observed bottleneck without personal records.", example: "Request → coordinator checks paper list → approval → update chat; overlaps reported in fictional scenario." },
      { id: "improvement", label: "Prioritized digital improvement", prompt: "Compare options and explain why one small change is appropriate.", example: "Choose one shared booking register over an all-department portal to address duplicate bookings first." },
      { id: "ownership", label: "People, access and responsibility", prompt: "Identify who owns the workflow, can view or edit records and supports maintenance.", example: "Coordinator approves; authorized staff view availability; designated administrator handles support." },
      { id: "pilot", label: "Pilot, measure and handover", prompt: "Define a test, success condition, fallback and training plan.", example: "Run fictional overlapping requests; reject conflicts; document manual fallback and train coordinator before rollout." },
    ],
    review: ["One actual workflow has clear boundaries and ownership.", "The proposal considers access, training and operational continuity.", "The pilot has a measure and a fallback before rollout."],
    question: { prompt: "What is the best starting point for organizational digitization?", options: ["Replace every manual tool at once", "Understand one workflow and test a manageable improvement", "Buy a new platform before identifying responsibilities"], correct: 1, explanation: "Understanding current operations allows a focused change with measurable benefits, clear ownership and manageable risk." },
    resources: [{ title: "Enterprise architecture", href: "/engineering/enterprise" }, { title: "Security foundations", href: "/engineering/security" }, { title: "Institutional collaboration", href: "/collaboration/institutional" }],
  },
];

export function findStudioProject(id: string) {
  return studioProjects.find((project) => project.id === id);
}

export const STUDIO_PROGRESS_KEY = "ej-studio-completed-v1";
export const STUDIO_FIELD_LIMIT = 1600;

export function parseStudioProgress(raw: string): string[] {
  if (raw.length > 1000) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return studioProjects.filter((project) => value.includes(project.id)).map((project) => project.id);
  } catch {
    return [];
  }
}

export function studioBrief(project: StudioProject, values: Readonly<Record<string, string>>): string {
  return [
    `EVANS JEP — ${project.title}`,
    "Self-guided practice draft. Not reviewed, certified or submitted. Keep any notes private.",
    `Intended outcome: ${project.outcome}`,
    ...project.fields.map((field) => `${field.label}\n${(values[field.id] ?? "").trim().slice(0, STUDIO_FIELD_LIMIT) || "Not yet completed"}`),
    "Self-review checklist:",
    ...project.review.map((item) => `[ ] ${item}`),
  ].join("\n\n");
}

// Exact minor-unit arithmetic for hypothetical inputs, bounded to safe integers.
type EstimateInput = { price: string; variableCost: string; fixedCost: string; units: string };
function moneyMinor(value: string) {
  if (!/^\d{1,9}(?:\.\d{1,2})?$/u.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
export function estimateOffer(input: EstimateInput) {
  const price = moneyMinor(input.price);
  const variableCost = moneyMinor(input.variableCost);
  const fixedCost = moneyMinor(input.fixedCost);
  if (price === null || variableCost === null || fixedCost === null || !/^\d{1,6}$/u.test(input.units)) return null;
  const units = Number(input.units);
  const contribution = price - variableCost;
  const sales = price * units;
  const totalCost = variableCost * units + fixedCost;
  const result = sales - totalCost;
  if (![sales, totalCost, result].every(Number.isSafeInteger)) return null;
  return {
    contribution, sales, totalCost, result,
    breakEvenUnits: contribution > 0 ? Math.ceil(fixedCost / contribution) : contribution === 0 && fixedCost === 0 ? 0 : null,
  };
}

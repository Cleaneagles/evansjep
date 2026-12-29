export type RoadmapStep = {
  id: string;
  title: string;
  action: string;
  deliverable: string;
  resource?: { title: string; href: string };
};

export type StartingPoint = {
  id: string;
  title: string;
  description: string;
  introduction: string;
  outcome: string;
  steps: readonly RoadmapStep[];
  next: { title: string; href: string; description: string };
};

export const startingPoints: readonly StartingPoint[] = [
  {
    id: "business",
    title: "Start a business",
    description: "Give an opportunity structure and commercial direction.",
    introduction: "Turn an initial opportunity into a business concept you can evaluate before committing significant resources.",
    outcome: "An initial business concept and launch plan.",
    steps: [
      { id: "opportunity", title: "Define the opportunity", action: "Describe the problem, the intended customer and why the problem matters. Identify what they currently use or do instead.", deliverable: "A one-sentence customer problem and a clear description of the audience." },
      { id: "market", title: "Understand your market", action: "Identify three alternatives, study their offers and speak to potential customers about their needs. Record observations separately from assumptions.", deliverable: "A short market comparison and a list of assumptions that need evidence." },
      { id: "model", title: "Develop a business model", action: "Define the offer, possible pricing approach, delivery method, estimated costs and how customers could discover it. Treat figures as estimates until verified.", deliverable: "A one-page business model with expected costs and open questions." },
      { id: "launch", title: "Plan a small test", action: "Choose one low-risk test, define a success measure and set a decision point. Review the evidence before expanding.", deliverable: "A launch experiment with a measurable success criterion and a review date.", resource: { title: "Learn to define an observable outcome", href: "/engineering/product" } },
    ],
    next: { title: "Explore business collaboration", href: "/collaboration/business", description: "If you have a defined commercial opportunity, review the existing inquiry pathway. Engagement is subject to review." },
  },
  {
    id: "skills",
    title: "Develop digital skills",
    description: "Build understanding through structured technical practice.",
    introduction: "Choose a useful skill, establish your foundations and put what you learn into practice through a small project.",
    outcome: "A personal learning plan and a practical project.",
    steps: [
      { id: "baseline", title: "Assess your starting point", action: "List the digital tasks you can complete independently and the tasks where you need help. Choose one capability to improve first.", deliverable: "A short skills inventory and one clear learning goal." },
      { id: "pathway", title: "Choose a learning pathway", action: "Select a structured journey that matches your interests and review its prerequisites. Start with the foundations rather than skipping ahead.", deliverable: "A sequence of lessons and a realistic study schedule.", resource: { title: "Explore learning journeys", href: "/journeys" } },
      { id: "practice", title: "Practice what you learn", action: "Complete a worked example, explain the underlying concept in your own words and attempt the associated exercise.", deliverable: "A completed technical exercise and a note on what you still need to understand.", resource: { title: "Start with software foundations", href: "/engineering/software" } },
      { id: "project", title: "Build a small project", action: "Define one useful outcome, build a minimal version and test it against the intended task. Record improvements for the next iteration.", deliverable: "A demonstrable project and a reflection on what you learned.", resource: { title: "Explore product foundations", href: "/engineering/product" } },
    ],
    next: { title: "Enter the Engineering Library", href: "/engineering", description: "Continue with the existing lessons, practical exercises and learning resources." },
  },
  {
    id: "website",
    title: "Build a website",
    description: "Plan a digital presence for a business or institution.",
    introduction: "Develop a practical website brief before choosing technology or commissioning development. This pathway works for businesses, schools, churches and other organizations.",
    outcome: "A prioritized website requirements brief.",
    steps: [
      { id: "purpose", title: "Identify the audience and purpose", action: "Name the organization type, the primary visitors and the action each visitor should be able to complete. Choose the most important outcome.", deliverable: "A short audience profile and website objective." },
      { id: "content", title: "Plan the content and capabilities", action: "List the information and features needed for launch. Consider accessibility, mobile use, contact information, content ownership and who will maintain updates.", deliverable: "A proposed page list and prioritized feature requirements." },
      { id: "constraints", title: "Define the practical constraints", action: "Identify available content, budget range, timing, domain ownership, data collection needs and ongoing maintenance responsibilities. Do not include credentials or confidential information.", deliverable: "A project constraints and responsibilities checklist.", resource: { title: "Understand requirements and boundaries", href: "/engineering/architecture" } },
      { id: "brief", title: "Prepare your project brief", action: "Combine your objectives, pages, requirements and constraints. Identify what is essential for the first release and what can follow later.", deliverable: "A non-confidential brief ready for technical discussion." },
    ],
    next: { title: "Explore engineering collaboration", href: "/collaboration/engineering", description: "Review the requirements for professional technical inquiries. Project acceptance is not automatic." },
  },
  {
    id: "idea",
    title: "Bring an idea to life",
    description: "Give an emerging concept focus and direction.",
    introduction: "Make an idea concrete, challenge its assumptions and identify a responsible way to test whether it is useful.",
    outcome: "An idea validation brief and a first experiment.",
    steps: [
      { id: "describe", title: "Describe the idea clearly", action: "Express your idea in one paragraph: who it is for, what it changes and why it matters. Keep proprietary details private.", deliverable: "A concise, non-confidential idea statement." },
      { id: "problem", title: "Identify the underlying problem", action: "Find the current alternatives and why they may be insufficient. Distinguish real observations from what you hope is true.", deliverable: "A problem statement with evidence and unanswered questions." },
      { id: "test", title: "Test the riskiest assumption", action: "Select one uncertain claim that could invalidate the idea. Design a small interview, model or experiment to investigate it.", deliverable: "A falsifiable assumption and one low-risk validation experiment.", resource: { title: "Explore research inquiries", href: "/research" } },
      { id: "prototype", title: "Define the smallest useful prototype", action: "Choose the smallest version that could demonstrate the idea's core value. Set a condition for continuing, revising or stopping.", deliverable: "A prototype scope and decision criteria.", resource: { title: "Learn product development principles", href: "/engineering/product" } },
    ],
    next: { title: "Discuss an idea", href: "/collaboration/ideas", description: "Review the existing non-confidential idea discussion pathway when your concept is ready." },
  },
  {
    id: "product",
    title: "Create a digital product",
    description: "Move from a defined problem toward a useful product.",
    introduction: "Develop a reasoned product concept and implementation plan before committing to a full build.",
    outcome: "An initial product architecture and prototype plan.",
    steps: [
      { id: "users", title: "Define the user and outcome", action: "Identify the intended user, their current difficulty and an observable outcome your product should improve.", deliverable: "A user problem and a measurable product success criterion.", resource: { title: "Build from an observable outcome", href: "/engineering/product" } },
      { id: "requirements", title: "Specify the essential requirements", action: "Describe the core user journey and the smallest set of capabilities required. Identify privacy, accessibility and reliability requirements.", deliverable: "A scoped requirements list and core user flow." },
      { id: "architecture", title: "Design the initial system", action: "Sketch the main components, data responsibilities, interfaces and important failure cases. Record assumptions and avoid premature infrastructure choices.", deliverable: "A simple architecture diagram and key technical decisions.", resource: { title: "Study systems architecture", href: "/engineering/architecture" } },
      { id: "prototype", title: "Plan and test the prototype", action: "Choose one end-to-end path, create a small prototype and define how to test its usefulness. Use results to revise the scope.", deliverable: "A prototype plan and a practical acceptance checklist.", resource: { title: "Practice software contracts", href: "/engineering/software" } },
    ],
    next: { title: "Explore engineering collaboration", href: "/collaboration/engineering", description: "Consider the existing inquiry pathway if a defined technical project requires professional discussion." },
  },
  {
    id: "organization",
    title: "Develop an organization",
    description: "Explore digital capabilities that support an institutional mission.",
    introduction: "Assess an organization's current capabilities and identify digitization opportunities that support its people and operations.",
    outcome: "An initial digital capability and transformation roadmap.",
    steps: [
      { id: "assessment", title: "Understand current operations", action: "Identify the organization's mission, key activities, people and existing tools. Document repeated work, information bottlenecks and service challenges.", deliverable: "A current-state operations summary." },
      { id: "gaps", title: "Identify capability gaps", action: "Identify which capabilities are missing or inefficient. Consider public communication, records, internal workflows, accessibility and service delivery.", deliverable: "A prioritized gap list with evidence.", resource: { title: "Explore enterprise architecture", href: "/engineering/enterprise" } },
      { id: "priorities", title: "Prioritize improvements", action: "Choose one high-value, manageable improvement. Identify its owner, beneficiaries, constraints, privacy considerations and success measure.", deliverable: "A prioritized improvement proposal and accountable owner." },
      { id: "roadmap", title: "Develop an implementation roadmap", action: "Break the improvement into assessment, design, testing and operational handover. Identify what skills, approvals and resources are needed.", deliverable: "A phased implementation roadmap with review points." },
    ],
    next: { title: "Explore institutional opportunities", href: "/collaboration/institutional", description: "Review the existing pathway for non-confidential institutional inquiries. Participation remains subject to review." },
  },
];

export function findStartingPoint(id: string) {
  return startingPoints.find((point) => point.id === id);
}

export const ROADMAP_STORAGE_KEY = "ej-starting-points-v1";
export type RoadmapProgress = Record<string, readonly string[]>;

export function parseRoadmapProgress(raw: string): RoadmapProgress {
  if (raw.length > 16000) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const entries: [string, readonly string[]][] = [];
    for (const point of startingPoints) {
      const saved = (value as Record<string, unknown>)[point.id];
      if (!Array.isArray(saved)) continue;
      const completed = point.steps.filter((step) => saved.includes(step.id)).map((step) => step.id);
      if (completed.length) entries.push([point.id, completed]);
    }
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

export function changeRoadmapProgress(current: RoadmapProgress, pointId: string, stepId: string, complete: boolean): RoadmapProgress {
  const point = findStartingPoint(pointId);
  if (!point || !point.steps.some((step) => step.id === stepId)) return current;
  const completed = new Set(current[pointId] ?? []);
  if (complete) completed.add(stepId);
  else completed.delete(stepId);
  const ordered = point.steps.filter((step) => completed.has(step.id)).map((step) => step.id);
  const next = { ...current };
  if (ordered.length) next[pointId] = ordered;
  else delete next[pointId];
  return next;
}

export function roadmapWorksheet(point: StartingPoint, completed: readonly string[]): string {
  const sections = point.steps.map((step, index) =>
    [`${index + 1}. ${step.title}`, `Status: ${completed.includes(step.id) ? "Complete" : "To do"}`, step.action, `Deliverable: ${step.deliverable}`, "My notes (keep private):", "________________________________"].join("\n"),
  );
  return [
    `EVANS JEP — ${point.title}`,
    point.outcome,
    "This is a self-guided planning worksheet, not an agreement or certification. Keep your completed worksheet private.",
    ...sections,
    `Next: ${point.next.title} — https://evansjep.vercel.app${point.next.href}`,
  ].join("\n\n");
}

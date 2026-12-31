import { isApprovedCanonicalOrigin } from "./canonical-origin.ts";

export type EndingFamily = "founder" | "institution" | "insight" | "research" | "learning" | "practice" | "roadmap" | "publishing" | "faith" | "community" | "services" | "discovery" | "support";
type Action = { href: string; label: string; description: string };
type Ending = { title: string; prompt: string; actions: readonly Action[]; share?: false };
const action = (href: string, label: string, description: string): Action => ({ href, label, description });

export const endings: Record<EndingFamily, Ending> = {
  founder: {
    title: "Let understanding become action.",
    prompt: "Choose one conviction that matters to you. Write down a small decision this week that would put it into practice.",
    actions: [action("/principles", "Explore the guiding principles", "Reflect on the values behind purposeful creation."), action("/start", "Choose a direction for your own work", "Find a practical roadmap for what you want to accomplish.")],
  },
  institution: {
    title: "Give an idea a foundation.",
    prompt: "Before building, define the need, who it serves and the evidence that would demonstrate progress.",
    actions: [action("/engineering/product", "Learn to define an outcome", "Translate an idea into an observable result."), action("/studio", "Turn the method into practice", "Work through a guided project.")],
  },
  insight: {
    title: "Don't let an idea end at reading.",
    prompt: "Identify an assumption you hold. What would change your mind? Write a question you can investigate.",
    actions: [action("/research", "Investigate a deeper question", "Explore areas of inquiry and instructional experiments."), action("/studio", "Put understanding to work", "Choose an applied exercise.")],
  },
  research: {
    title: "Make curiosity testable.",
    prompt: "Write what you know, what you suspect and one observation that could distinguish the two.",
    actions: [action("/engineering", "Build your technical understanding", "Find principles and exercises for reasoned engineering."), action("/studio", "Design a small experiment", "Practice with a concrete project.")],
  },
  learning: {
    title: "Learn it. Explain it. Apply it.",
    prompt: "Explain one concept without jargon to a friend, then build a small example that demonstrates it.",
    actions: [action("/studio", "Choose a hands-on exercise", "Practice with a worked example and project brief."), action("/journeys", "Find a structured learning path", "Continue developing related capabilities.")],
  },
  practice: {
    title: "Make your learning visible.",
    prompt: "Record what you tried, what worked and what you would change. Keep a small example you can return to or explain to someone else.",
    actions: [action("/engineering", "Deepen your technical foundations", "Connect your project to the principles behind it."), action("/start", "Plan the next meaningful step", "Select a roadmap for your ambition.")],
  },
  roadmap: {
    title: "A small step is still progress.",
    prompt: "Choose one step you can complete with the resources you already have. Define the result and when you will review it.",
    actions: [action("/studio", "Start a practical exercise", "Use a guided project to make your plan concrete."), action("/engineering", "Develop the capabilities you need", "Explore available technical learning.")],
  },
  publishing: {
    title: "Keep a question worth returning to.",
    prompt: "When you read, note one idea that challenges your understanding and one question to investigate further.",
    actions: [action("/thinking", "Continue exploring ideas", "Find the available insights and knowledge pathways."), action("/engineering", "Read with a practical purpose", "Strengthen your skills through technical lessons.")],
  },
  faith: {
    title: "Carry reflection into daily life.",
    prompt: "Return to the referenced Scripture in context. Consider one way to practice stewardship and responsibility today.",
    actions: [action("/divine-architecture", "Explore the Scripture reading framework", "Continue studying with the referenced passages."), action("/about#faith", "Understand the personal foundation", "Read the founder's faith and convictions.")],
  },
  community: {
    title: "Begin with a better conversation.",
    prompt: "Share a useful public resource with someone and ask which part challenged their thinking. Listen before offering an answer.",
    actions: [action("/discover", "Find a resource to discuss", "Browse the public knowledge collection."), action("/research", "Explore open questions", "Find areas for thoughtful inquiry.")],
  },
  services: {
    title: "Start with clarity, not complexity.",
    prompt: "Write down the problem, the people affected, the desired outcome and your constraints before deciding what to build.",
    actions: [action("/start", "Shape your initial direction", "Use a roadmap to clarify what you need."), action("/studio", "Prepare a practical project brief", "Explore guided project preparation.")],
    share: false,
  },
  discovery: {
    title: "Find something you can use today.",
    prompt: "Select a resource that answers a real question, then choose one way to apply what you learned.",
    actions: [action("/start", "Start with a goal", "Choose a practical learning or building roadmap."), action("/studio", "Move from reading to doing", "Explore a guided exercise.")],
  },
  support: {
    title: "Find what you need.",
    prompt: "The public knowledge directory and practical roadmaps are available without a member account.",
    actions: [action("/discover", "Browse public resources", "Return to knowledge and learning."), action("/start", "Find your next step", "Choose a goal and begin a roadmap.")],
    share: false,
  },
};

// Exact registered public destinations only. Private workspaces and unknown
// routes, historical aliases, query parameters and user-entered data are excluded.
export const fixedEndings: Readonly<Record<string, EndingFamily>> = {
  "/about": "founder", "/founder": "founder", "/media": "founder", "/impact": "founder",
  "/pectran": "institution", "/enterprise": "institution",
  "/thinking": "insight", "/principles": "insight", "/focus": "insight", "/atlas": "insight",
  "/research": "research", "/engineering": "learning", "/journeys": "learning",
  "/studio": "practice", "/templates": "practice", "/products": "practice", "/start": "roadmap", "/books": "publishing", "/archive": "publishing",
  "/faith": "faith", "/my-word": "faith", "/my-word/2027": "faith",
  "/divine-architecture": "faith", "/divine-architecture/creation": "faith",
  "/divine-architecture/created-in-his-image": "faith", "/divine-architecture/pillars": "faith",
  "/divine-architecture/reflections": "faith", "/divine-architecture/studies": "faith",
  "/divine-architecture/laboratory": "faith",
  "/community": "community", "/collaboration": "services", "/contact": "services",
  "/collaboration/business": "services", "/collaboration/engineering": "services",
  "/collaboration/ideas": "services", "/collaboration/institutional": "services",
  "/services": "services", "/discover": "discovery", "/privacy": "support", "/accessibility": "support",
};

const detailFamilies: Readonly<Record<string, EndingFamily>> = {
  engineering: "learning", studio: "practice", templates: "practice", products: "practice", start: "roadmap", services: "services",
  thinking: "insight", research: "research", books: "publishing", writing: "publishing",
  "divine-architecture": "faith",
};

export function registeredDetailFamily(path: string): EndingFamily | undefined {
  if (!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+){1,3}$/.test(path)) return undefined;
  const family = detailFamilies[path.split("/")[1]];
  return Object.hasOwn(endings, family) ? family : undefined;
}

export function resolveEnding(path: string, registered: Readonly<Record<string, EndingFamily>> = {}): Ending | undefined {
  const detail = registeredDetailFamily(path);
  const family = fixedEndings[path] ?? (detail && registered[path] === detail ? detail : undefined);
  if (!family || !Object.hasOwn(endings, family)) return undefined;
  const ending = endings[family];
  return { ...ending, actions: ending.actions.filter(({ href }) => href !== path) };
}

export function publicShareUrl(origin: string, path: string, registered: Readonly<Record<string, EndingFamily>> = {}): string | undefined {
  if (!isApprovedCanonicalOrigin(origin)) return undefined;
  if (path === "/") return origin;
  const ending = resolveEnding(path, registered);
  if (!ending || ending.share === false || !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+){0,3}$/.test(path)) return undefined;
  return new URL(path, origin).href;
}

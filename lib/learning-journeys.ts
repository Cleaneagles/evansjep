import { lessons } from "./engineering-lessons.ts";
import { curriculum } from "./learning-curriculum.ts";

export const learningJourneys = [
  { id: "systems", title: "Systems engineering foundations", description: "Follow contracts, architecture, data, distributed behaviour, API boundaries and capacity.", goals: ["api-contracts", "data-modeling", "distributed", "cloud", "security", "ai", "agents"] },
  { id: "intelligence", title: "Responsible applied intelligence", description: "Evaluate AI, retrieve authorized evidence and keep tool execution under policy.", goals: ["retrieval", "agents"] },
  { id: "production", title: "Production engineering and stewardship", description: "Work from user outcomes through testing, observability and authorized release.", goals: ["storefront", "opensource", "enterprise", "release-engineering"] },
] as const;

// Stable depth-first prerequisite closure. A shared prerequisite appears once,
// before its dependants; unknown IDs and cycles fail rather than disappearing.
export function orderJourney(goals: readonly string[]) {
  const result: string[] = [];
  const visited = new Set<string>();
  const active = new Set<string>();
  function visit(id: string) {
    if (visited.has(id)) return;
    if (active.has(id)) throw new Error("Cyclic learning prerequisite");
    if (!curriculum[id] || !lessons.some(lesson => lesson.id === id)) throw new Error("Unknown learning prerequisite");
    active.add(id);
    for (const prerequisite of curriculum[id].prerequisites) visit(prerequisite);
    active.delete(id);
    visited.add(id);
    result.push(id);
  }
  for (const id of goals) visit(id);
  return result;
}

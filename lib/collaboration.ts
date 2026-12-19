export const pathways = [
  {
    id: "ideas",
    title: "Discuss an idea",
    description: "Explore a question, concept or opportunity.",
    destination: "Evans Jep",
    prompt: "Describe the idea at a non-confidential level and the discussion you would like to have.",
  },
  {
    id: "research",
    title: "Research collaboration",
    description: "Explore shared research interests and methods.",
    destination: "Evans Jep or PECTRAN, subject to review",
    prompt: "Describe the research question, your background and proposed contribution.",
  },
  {
    id: "business",
    title: "Business partnerships",
    description: "Explore commercial and institutional opportunities.",
    destination: "PECTRAN, subject to review",
    prompt: "Describe the organization, opportunity and intended outcome.",
  },
  {
    id: "engineering",
    title: "Engineering collaboration",
    description: "Discuss technology, architecture and practical creation.",
    destination: "PECTRAN, subject to review",
    prompt: "Describe the technical problem and proposed collaboration.",
  },
  {
    id: "institutional",
    title: "Institutional opportunities",
    description: "Explore an institutional initiative or research opportunity.",
    destination: "PECTRAN, subject to review",
    prompt: "Describe the institution, intended outcome and non-confidential context.",
  },
  {
    id: "exchange",
    title: "Intellectual exchange",
    description: "Discuss perspectives, questions and shared inquiry.",
    destination: "Evans Jep",
    prompt: "Describe the question or area of knowledge and your intended contribution.",
  },
  {
    id: "publishing",
    title: "Publishing and media",
    description: "Discuss books, interviews and intellectual exchange.",
    destination: "Evans Jep",
    prompt: "Describe the publication, audience and proposed engagement.",
  },
] as const;
export function findPathway(id: string) {
  return pathways.find((p) => p.id === id);
}

export const identity = {
  name: "Evans Jep",
  positioning: "Thinking in systems. Building for what comes next.",
  description: "Exploring ideas, architecting systems and building enterprises for an evolving world.",
  principle: "Discipline is Freedom.",
  url: "https://evansjep.vercel.app",
} as const;

export const canIndex = process.env.VERCEL_ENV === "production";

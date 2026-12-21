import { lessons } from "./engineering-lessons";

const inquiryIds = new Set(["ai", "agents", "architecture", "distributed"]);
export const researchInquiries = lessons.filter((lesson) => inquiryIds.has(lesson.id));

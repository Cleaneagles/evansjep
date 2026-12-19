import records from "@/content/publications.json";
import { publicPublications } from "./publication-schema";

export * from "./publication-schema";
export const publications = publicPublications(records);

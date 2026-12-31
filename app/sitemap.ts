import type { MetadataRoute } from "next";
import { lessons } from "@/lib/engineering-lessons";
import { professionalServices } from "@/lib/professional-services";
import { studioProjects } from "@/lib/practice-studio";
import { startingPoints } from "@/lib/starting-points";
import { websiteTemplates } from "@/lib/website-kit";
import { identity } from "@/lib/identity";
import { publicationPath, publications } from "@/lib/publications";

export default function sitemap(): MetadataRoute.Sitemap {
  const sections = [
    ...new Set([
      "/",
      "/about",
      "/media",
      "/thinking",
      "/research",
      "/engineering",
      "/journeys",
      "/start",
      "/studio",
      "/products",
      "/products/launch-packages",
      "/products/business-launch-kit",
      "/products/commerce-launch-kit",
      "/products/brand-identity-kit",
      "/products/marketing-launch-kit",
      "/templates",
      ...websiteTemplates.map(({ id }) => `/templates/${id}`),
      "/services",
      ...professionalServices.map(({ id }) => `/services/${id}`),
      ...studioProjects.map(({ id }) => `/studio/${id}`),
      ...startingPoints.map(({ id }) => `/start/${id}`),
      ...lessons.map(({ id }) => `/engineering/${id}`),
      "/focus",
      "/my-word",
      "/my-word/2027",
      "/principles",
      "/contact",
      "/privacy",
      "/accessibility",
      ...publications.map(({ collection }) => `/${collection}`),
    ]),
  ];
  return [
    ...sections.map((path) => ({ url: new URL(path, identity.url).href })),
    ...publications.map((entry) => ({
      url: new URL(publicationPath(entry), identity.url).href,
      lastModified: entry.revised ?? entry.firstPublished,
    })),
  ];
}

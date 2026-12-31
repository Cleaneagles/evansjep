import "server-only";
import { books } from "./books";
import { readingRecords } from "./divine-architecture/reading";
import { lessons } from "./engineering-lessons";
import { publications, publicationPath, collectionNames } from "./publications";
import { researchInquiries } from "./research-inquiries";
import { professionalServices } from "./professional-services";
import { studioProjects } from "./practice-studio";
import { websiteTemplates } from "./website-kit";
import { startingPoints } from "./starting-points";
import type { KnowledgeResource } from "./knowledge-search";

export function approvedKnowledge(): KnowledgeResource[] {
  return [
    ...publications.map<KnowledgeResource>(p => ({
      id: publicationPath(p), title: p.title, description: p.description, author: p.author,
      category: collectionNames[p.collection], topics: p.topics, date: p.firstPublished,
      source: p.collection === "research" ? "research" : "publications", kind: "publication", href: publicationPath(p),
    })),
    ...books().map<KnowledgeResource>(b => ({
      id: `book:${b.slug}`, title: b.title, description: b.description, author: b.author,
      category: "Book", topics: b.topics, date: b.publishedAt?.slice(0, 10),
      source: "publications", kind: "book", href: `/books/${b.slug}`,
    })),
  ];
}

export function publicKnowledge(): KnowledgeResource[] {
  const destinations = [
    ["About", "Personal identity and life journey", "/about"],
    ["Enterprise ecosystem", "Institutional direction and approved venture records", "/enterprise"],
    ["Impact & Legacy", "Documented contributions and long-term aspirations", "/impact"],
    ["Learning Journeys", "Structured technical learning", "/journeys"],
    ["Digital products and launch kits", "Free practical tools, editable project files and downloadable launch resources", "/products"],
    ["Professional launch packages", "Compare proposed business, professional presence and commerce scopes; prepare a non-confidential quotation enquiry and downloadable acceptance matrix", "/products/launch-packages"],
    ["Business Launch Kit", "Prepare a business plan, compare sales scenarios, calculate break-even and cash flow, and download planning files", "/products/business-launch-kit"],
    ["Brand Identity Launch Kit", "Create an editable visual identity, original starter logo assets, colour contrast checks, brand guidelines, design tokens and positioning brief", "/products/brand-identity-kit"],
    ["Digital Marketing & Content Launch Kit", "Plan a campaign, build a content calendar, write social and email posts, generate tracking links and record actual budget and performance", "/products/marketing-launch-kit"],
    ["Digital Commerce Launch Kit", "Build a product catalogue, calculate private inventory costs and export an independent storefront with a working basket and order-request files", "/products/commerce-launch-kit"],
    ["Website Launch Kit", "Customize and download real responsive offline website starters and launch guidance", "/templates"],
    ["Practice Studio", "Guided applied projects, worked examples and project briefs", "/studio"],
    ["Professional Services", "Project development services and structured project enquiry preparation", "/services"],
    ["Living Knowledge Archive", "Approved public records", "/archive"],
    ["Founder’s Office", "Strategic direction and professional engagement", "/founder"],
    ["Intelligence Atlas", "Connected knowledge pathways", "/atlas"],
    ["PECTRAN", "Independent enterprise introduction", "/pectran"],
    ["My Library", "Personal learning workspace", "/my-library"],
    ["The Forum", "Intellectual exchange", "/community"],
    ["Current focus", "Areas of inquiry and development", "/focus"],
    ["Collaboration", "Professional engagement", "/collaboration"],
    ["Insights", "First principles and long-term thinking", "/thinking"],
    ["Engineering Library", "Technical instruction and exercises", "/engineering"],
  ];
  return [
    ...approvedKnowledge(),
    ...professionalServices.map<KnowledgeResource>((service) => ({
      id: `service:${service.id}`, title: service.title, description: service.description, category: "Professional service", topics: service.scope.map((option) => option.label), source: "platform", kind: "destination", href: `/services/${service.id}`,
    })),
    ...studioProjects.map<KnowledgeResource>((project) => ({
      id: `practice:${project.id}`, title: project.title, description: project.description, category: "Practice project", source: "platform", kind: "destination", href: `/studio/${project.id}`,
    })),
    ...websiteTemplates.map<KnowledgeResource>((template) => ({
      id: `template:${template.id}`, title: template.name, description: template.description, category: "Website template", source: "platform", kind: "destination", href: `/templates/${template.id}`,
    })),
    ...startingPoints.map<KnowledgeResource>((point) => ({
      id: `roadmap:${point.id}`, title: point.title, description: point.introduction, category: "Practical roadmap", source: "platform", kind: "destination", href: `/start/${point.id}`,
    })),
    ...destinations.map<KnowledgeResource>(([title, description, href]) => ({
      id: href, title, description, href, category: "Platform destination", source: "platform", kind: "destination",
    })),
    ...lessons.map<KnowledgeResource>(l => ({
      id: `lesson:${l.id}`, title: l.title, description: l.principle, category: l.domain,
      source: "engineering", kind: "lesson", href: `/engineering/${l.id}`,
    })),
    ...researchInquiries.map<KnowledgeResource>(l => ({
      id: `inquiry:${l.id}`, title: l.domain, description: `Instructional inquiry — ${l.exercise}`,
      category: "Research exercises", source: "research", kind: "inquiry", href: `/engineering/${l.id}`,
    })),
    ...readingRecords.map<KnowledgeResource>(r => ({
      id: r.id, title: r.title, description: `${r.reference} — ${r.kind === "Study topic" ? "Study prompt awaiting editorial review" : "Scripture reading reference"}`,
      category: `Scripture ${r.kind}`, source: "scripture", kind: "scripture", href: r.href,
    })),
    { id: "/faith", title: "Faith & Convictions", description: "Personal biblical foundations and declarations.", category: "Faith", source: "scripture", kind: "destination", href: "/faith" },
    { id: "/my-word", title: "My Word", description: "Annual personal declarations.", category: "Faith", source: "scripture", kind: "destination", href: "/my-word" },
    { id: "/divine-architecture", title: "The Divine Architecture", description: "Scripture reading, human development and stewardship.", category: "Faith", source: "scripture", kind: "destination", href: "/divine-architecture" },
    { id: "/research", title: "Research", description: "Questions and reproducible instructional experiments.", category: "Research", source: "research", kind: "destination", href: "/research" },
    { id: "/books", title: "Books & Publications", description: "Approved editions and reading material.", category: "Publishing", source: "publications", kind: "destination", href: "/books" },
  ];
}

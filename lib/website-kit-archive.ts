import {
  type WebsiteDraft, type WebsiteTemplate, readWebsiteDraft,
  renderWebsite, websiteDraftIssues, websiteLaunchGuide, websiteRequirements,
} from "./website-kit.ts";

import { type ArchiveFile, buildTextArchive } from "./zip-archive.ts";

export function websitePackageFiles(template: WebsiteTemplate, raw: WebsiteDraft): ArchiveFile[] {
  const draft = readWebsiteDraft(raw, template);
  if (!draft || websiteDraftIssues(draft).length) throw new Error("Complete the website project before exporting.");
  return [
    { name: "index.html", text: renderWebsite(template, draft, "export") },
    { name: "project.json", text: `${JSON.stringify(draft, null, 2)}\n` },
    { name: "website-brief.txt", text: websiteRequirements(template, draft) },
    { name: "README.md", text: websiteLaunchGuide(template) },
  ];
}

export function buildWebsiteArchive(template: WebsiteTemplate, draft: WebsiteDraft): Uint8Array<ArrayBuffer> {
  return buildTextArchive(websitePackageFiles(template, draft));
}

export const websiteKitVersion = 1;

export const websiteTemplates = [
  {
    id: "service-business",
    name: "Service Business",
    category: "Professional services",
    description: "A confident, conversion-focused introduction for an independent practice, local business or consultancy.",
    cardHeading: "Services",
    cardLabel: "Service",
    theme: "petrol",
    headline: "Practical support for your next step.",
    introduction: "Explain who you help, the problem you solve and how a customer can begin.",
    about: "Introduce your business, the experience you can demonstrate and the way you approach your work.",
    items: [
      { title: "First service", description: "Describe a specific outcome, who it is for and what is included." },
      { title: "Second service", description: "Outline another service and any requirements before getting started." },
      { title: "Third service", description: "Explain the next useful offering or a continuing support option." },
    ],
  },
  {
    id: "creative-portfolio",
    name: "Creative Portfolio",
    category: "Independent professionals",
    description: "A spacious editorial portfolio for designers, developers and other independent professionals.",
    cardHeading: "Selected work",
    cardLabel: "Project",
    theme: "ink",
    headline: "Thoughtful work. Clear purpose.",
    introduction: "Introduce your discipline, the work you create and the problems that interest you.",
    about: "Say what shapes your approach. Describe your actual contributions and the skills you can demonstrate.",
    items: [
      { title: "First project", description: "Add the context, your contribution and a result you can substantiate." },
      { title: "Second project", description: "Explain the challenge and the process behind your work." },
      { title: "Third project", description: "Share a relevant project and what you learned from it." },
    ],
  },
  {
    id: "organization",
    name: "Organization",
    category: "Teams and initiatives",
    description: "A structured introduction for a school, community, nonprofit or growing organization.",
    cardHeading: "Programmes and priorities",
    cardLabel: "Programme",
    theme: "earth",
    headline: "A shared purpose, put into practice.",
    introduction: "Describe your organization's mission, the people you serve and how visitors can participate.",
    about: "Explain your mission, governance or team and how your organization actually operates. Keep claims accurate.",
    items: [
      { title: "First programme", description: "Explain its purpose, audience and how people can learn more." },
      { title: "Second programme", description: "Describe a current activity and the people it is designed to serve." },
      { title: "Third programme", description: "Describe another priority, initiative or resource." },
    ],
  },
] as const;

export type WebsiteTemplate = (typeof websiteTemplates)[number];
export type TemplateId = WebsiteTemplate["id"];

export const websiteThemes = {
  petrol: { label: "Deep petrol", background: "#f2f5f3", surface: "#ffffff", ink: "#15282c", accent: "#183940", muted: "#3f5052", onAccent: "#ffffff" },
  ink: { label: "Editorial ink", background: "#f7f6f2", surface: "#ffffff", ink: "#191d22", accent: "#2f374b", muted: "#45494f", onAccent: "#ffffff" },
  earth: { label: "Quiet earth", background: "#f5f1e9", surface: "#ffffff", ink: "#28261e", accent: "#46533d", muted: "#4a4c42", onAccent: "#ffffff" },
  blue: { label: "Atlantic blue", background: "#eef3f8", surface: "#ffffff", ink: "#142e45", accent: "#1e4b72", muted: "#435466", onAccent: "#ffffff" },
} as const;

export type WebsiteTheme = keyof typeof websiteThemes;
export type WebsiteItem = { title: string; description: string };
export type WebsiteDraft = {
  version: typeof websiteKitVersion;
  template: TemplateId;
  theme: WebsiteTheme;
  name: string;
  headline: string;
  introduction: string;
  about: string;
  email: string;
  items: WebsiteItem[];
  image: string;
  imageAlt: string;
};

export const websiteLimits = {
  name: 80, headline: 120, introduction: 320, about: 1500, email: 160,
  title: 80, description: 480, imageAlt: 200, imageBytes: 2 * 1024 * 1024,
  projectBytes: 3 * 1024 * 1024,
} as const;

export function findWebsiteTemplate(id: string): WebsiteTemplate | undefined {
  return websiteTemplates.find((template) => template.id === id);
}

export function createWebsiteDraft(template: WebsiteTemplate): WebsiteDraft {
  return {
    version: websiteKitVersion, template: template.id, theme: template.theme,
    name: "Your website name", headline: template.headline,
    introduction: template.introduction, about: template.about,
    email: "", items: template.items.map((item) => ({ ...item })), image: "", imageAlt: "",
  };
}

export function validWebsiteEmail(value: string): boolean {
  return value.length <= websiteLimits.email &&
    /^[a-z0-9._+-]+@[a-z0-9]+(?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9]+(?:[a-z0-9-]*[a-z0-9])?)+$/i.test(value);
}

export function validWebsiteImage(value: string): boolean {
  if (value.length > Math.ceil(websiteLimits.imageBytes / 3) * 4 + 40 ||
    !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  const [header, encoded] = value.split(",");
  if (encoded.length % 4 !== 0 || encoded.length < 16) return false;
  try {
    const prefix = atob(encoded.slice(0, 16));
    if (header === "data:image/png;base64") return prefix.startsWith("\x89PNG\r\n\x1a\n");
    if (header === "data:image/jpeg;base64") return prefix.startsWith("\xff\xd8\xff");
    return prefix.startsWith("RIFF") && prefix.slice(8, 12) === "WEBP";
  } catch { return false; }
}

function boundedText(value: unknown, limit: number, required = false): value is string {
  return typeof value === "string" && value.length <= limit &&
    !Array.from(value).some((character) => {
      const code = character.charCodeAt(0);
      return code === 127 || (code < 32 && ![9, 10, 13].includes(code));
    }) &&
    (!required || value.trim().length > 0);
}

export function websiteDraftIssues(draft: WebsiteDraft): string[] {
  const issues: string[] = [];
  if (!boundedText(draft.name, websiteLimits.name, true)) issues.push("Enter a website name.");
  if (!boundedText(draft.headline, websiteLimits.headline, true)) issues.push("Enter a headline.");
  if (!boundedText(draft.introduction, websiteLimits.introduction, true)) issues.push("Enter an introduction.");
  if (!boundedText(draft.about, websiteLimits.about, true)) issues.push("Add an about section.");
  if (draft.email && !validWebsiteEmail(draft.email.trim())) issues.push("Use a valid public email address or leave it blank.");
  if (draft.items.length !== 3 || draft.items.some((item) => !boundedText(item.title, websiteLimits.title, true) || !boundedText(item.description, websiteLimits.description, true))) {
    issues.push("Complete the title and description of all three content items.");
  }
  if (draft.image && (!validWebsiteImage(draft.image) || !boundedText(draft.imageAlt, websiteLimits.imageAlt, true))) {
    issues.push("Use a supported local image and describe it for accessibility.");
  }
  return issues;
}

// Imported JSON is data, never HTML or executable instructions. Reconstruct only
// known keys after checking their types, exact template, theme and bounds.
export function readWebsiteDraft(value: unknown, template: WebsiteTemplate): WebsiteDraft | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const input = value as Record<string, unknown>;
  if (input.version !== websiteKitVersion || input.template !== template.id ||
    typeof input.theme !== "string" || !Object.hasOwn(websiteThemes, input.theme)) return undefined;
  if (!boundedText(input.name, websiteLimits.name) || !boundedText(input.headline, websiteLimits.headline) ||
    !boundedText(input.introduction, websiteLimits.introduction) || !boundedText(input.about, websiteLimits.about) ||
    !boundedText(input.email, websiteLimits.email) || !boundedText(input.imageAlt, websiteLimits.imageAlt) ||
    typeof input.image !== "string" || (input.image !== "" && !validWebsiteImage(input.image)) ||
    !Array.isArray(input.items) || input.items.length !== 3) return undefined;
  const items: WebsiteItem[] = [];
  for (const item of input.items) {
    if (!item || typeof item !== "object" || !boundedText(item.title, websiteLimits.title) ||
      !boundedText(item.description, websiteLimits.description)) return undefined;
    items.push({ title: item.title, description: item.description });
  }
  return {
    version: websiteKitVersion, template: template.id, theme: input.theme as WebsiteTheme,
    name: input.name, headline: input.headline, introduction: input.introduction,
    about: input.about, email: input.email, items, image: input.image, imageAlt: input.imageAlt,
  };
}

export function websiteFileName(draft: WebsiteDraft): string {
  const safe = draft.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/g, "");
  return safe || draft.template;
}

export function escapeWebsiteText(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

const baseCss = `
*{box-sizing:border-box}
:root{color-scheme:light}
html{scroll-padding-top:1rem}
body{margin:0;font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:var(--bg);color:var(--ink);overflow-wrap:anywhere}
a{color:inherit;text-underline-offset:.18em}
a:focus-visible{outline:3px solid var(--accent);outline-offset:4px;box-shadow:0 0 0 6px var(--surface)}
img{display:block;width:100%;height:auto}
h1,h2,h3,p{margin:0}
h1,h2{font-family:Georgia,serif;font-weight:400;letter-spacing:-.035em;line-height:1.05}
h1{font-size:clamp(2.6rem,7vw,5.3rem);max-width:15ch}
h2{font-size:clamp(1.9rem,4vw,3.1rem)}
h3{font-size:1.2rem;line-height:1.25}
.wrap{width:min(100% - 2.5rem,70rem);margin-inline:auto}
.skip{position:absolute;top:-10rem;left:1rem;background:var(--surface);padding:.75rem;z-index:3}
.skip:focus{top:1rem}
.header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;padding-block:1.25rem;border-bottom:1px solid var(--muted)}
.brand{text-decoration:none;font-weight:800;font-size:1.1rem;max-width:min(100%,26rem)}
nav{display:flex;gap:.25rem 1.3rem;flex-wrap:wrap}
nav a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;font-size:.92rem}
.hero{padding-block:clamp(3rem,9vw,7rem);display:grid;gap:clamp(1.5rem,4vw,3.5rem)}
.hero-copy,.section-copy{display:grid;align-content:center;gap:1.2rem;min-width:0}
.hero-copy p,.section-copy p{max-width:62ch;color:var(--muted);white-space:pre-line}
.button{display:inline-flex;min-height:48px;align-items:center;justify-content:center;text-decoration:none;padding:.75rem 1.2rem;background:var(--accent);color:var(--on-accent);font-weight:700;border-radius:.25rem;justify-self:start}
.button:focus-visible{outline-color:var(--accent)}
.hero-image{width:100%;max-height:40rem;aspect-ratio:4/3;object-fit:cover;border-radius:.25rem}
.section{padding-block:clamp(2.5rem,6vw,5rem);border-top:1px solid var(--muted);display:grid;gap:1.8rem}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}
.card{background:var(--surface);padding:clamp(1rem,3vw,2rem);min-width:0;display:grid;align-content:start;gap:.8rem;border:1px solid var(--muted)}
.card p{color:var(--muted);white-space:pre-line}
.contact{padding:clamp(1.25rem,5vw,3.25rem);background:var(--accent);color:var(--on-accent);display:grid;gap:1rem}
.contact a{width:fit-content;max-width:100%;font-weight:700;color:var(--on-accent)}
.contact a:focus-visible{outline-color:var(--on-accent);box-shadow:none}
.footer{padding-block:2rem;font-size:.9rem;color:var(--muted)}
.service-business .hero{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);align-items:center}
.service-business .hero:not(:has(img)){grid-template-columns:minmax(0,1fr)}
.creative-portfolio .hero{border-bottom:0;align-items:start}
.creative-portfolio h1{font-size:clamp(2.9rem,9vw,6.5rem);max-width:18ch}
.creative-portfolio .hero-image{aspect-ratio:16/7}
.creative-portfolio .cards{grid-template-columns:1fr}
.creative-portfolio .card{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:1.5rem}
.organization .hero{background:var(--surface);padding-inline:clamp(1.1rem,6vw,4rem);margin-block:2rem}
.organization .section{grid-template-columns:minmax(0,1fr) minmax(0,2fr);align-items:start}
.organization .cards{grid-template-columns:1fr}
.organization .card{border-block-start:3px solid var(--accent)}
@media(max-width:48rem){.cards,.service-business .hero,.organization .section,.creative-portfolio .card{grid-template-columns:1fr}.hero{padding-block:3rem}.hero-image{max-height:24rem}}
@media(max-width:26rem){.wrap{width:calc(100% - 1.5rem)}nav{gap:.15rem 1rem}.header{gap:.25rem}}
`;

export function renderWebsite(template: WebsiteTemplate, raw: WebsiteDraft, mode: "preview" | "export" = "preview"): string {
  // Treat the draft as untrusted even when produced by the local editor.
  const draft = readWebsiteDraft(raw, template) ?? createWebsiteDraft(template);
  const t = websiteThemes[draft.theme];
  const e = escapeWebsiteText;
  const name = e(draft.name.trim() || "Your website name");
  const headline = e(draft.headline.trim() || "Your headline");
  const introduction = e(draft.introduction.trim());
  const about = e(draft.about.trim());
  const cards = draft.items.map((item) => `<article class="card"><h3>${e(item.title.trim() || "Untitled")}</h3><p>${e(item.description.trim())}</p></article>`).join("");
  const img = draft.image && validWebsiteImage(draft.image) ?
    `<img class="hero-image" src="${e(draft.image)}" alt="${e(draft.imageAlt)}" loading="eager">` : "";
  const email = draft.email.trim();
  // Preview never launches an email app; the actual exported site has a real
  // bare mailto only when a valid public address was deliberately supplied.
  const contact = validWebsiteEmail(email)
    ? mode === "export" ? `<a href="mailto:${e(email)}">${e(email)}</a>` : `<p>${e(email)}</p>`
    : "<p>Add a public business email before publishing if you want visitors to contact you.</p>";
  const fragment = (id: string) => (mode === "preview" ? "about:srcdoc#" : "#") + id;
  const noindex = mode === "preview" ? '<meta name="robots" content="noindex, nofollow">' : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
${noindex}<title>${name}</title><meta name="description" content="${introduction}">
<style>:root{--bg:${t.background};--surface:${t.surface};--ink:${t.ink};--accent:${t.accent};--muted:${t.muted};--on-accent:${t.onAccent}}${baseCss}</style></head>
<body class="${template.id}"><a class="skip" href="${fragment("main-content")}">Skip to content</a><header class="wrap header"><a class="brand" href="${fragment("main-content")}">${name}</a><nav aria-label="Primary navigation"><a href="${fragment("work")}">${e(template.cardHeading)}</a><a href="${fragment("about")}">About</a><a href="${fragment("contact")}">Contact</a></nav></header>
<main id="main-content" class="wrap"><section class="hero" aria-labelledby="site-title"><div class="hero-copy"><h1 id="site-title">${headline}</h1><p>${introduction}</p><a class="button" href="${fragment("contact")}">Get in touch</a></div>${img}</section>
<section id="work" class="section" aria-labelledby="work-title"><h2 id="work-title">${e(template.cardHeading)}</h2><div class="cards">${cards}</div></section>
<section id="about" class="section" aria-labelledby="about-title"><h2 id="about-title">About</h2><div class="section-copy"><p>${about}</p></div></section>
<section id="contact" class="contact" aria-labelledby="contact-title"><h2 id="contact-title">Let's connect.</h2>${contact}</section></main>
<footer class="wrap footer"><p>${name}</p></footer></body></html>`;
}

export function websiteRequirements(template: WebsiteTemplate, draft: WebsiteDraft): string {
  return [
    "WEBSITE PROJECT BRIEF", "", "Website: " + draft.name.trim(), "Template: " + template.name,
    "Primary audience: [Confirm the real people this website is for]",
    "Primary action: Contact the website owner", "", "Headline: " + draft.headline.trim(),
    "Introduction: " + draft.introduction.trim(), "", "About: " + draft.about.trim(), "",
    template.cardHeading.toUpperCase(),
    ...draft.items.map((item) => item.title.trim() + "\n" + item.description.trim()), "",
    "Public contact: " + (validWebsiteEmail(draft.email.trim()) ? draft.email.trim() : "[Still to confirm]"),
    "Hero image: " + (draft.image ? draft.imageAlt.trim() : "No image included"), "",
    "Acceptance criteria", "- Replace all generic starter content with accurate, owned content.",
    "- Test the website on a narrow phone, tablet and desktop; verify navigation and readability.",
    "- Confirm the public email, image rights, accessibility and hosting/domain ownership.",
    "- Check actual HTTPS, links, contact and public disclosures after authorized deployment.",
    "- This scope excludes hosted forms, payments, accounts, analytics and database storage.",
    "", "Budget, timeline, owner, contractual terms and publication approval: [Confirm separately]",
  ].join("\n");
}

export function websiteLaunchGuide(template: WebsiteTemplate): string {
  return [
    "# Website Launch Kit — " + template.name, "",
    "A genuine, editable, standalone HTML/CSS website. No build command, account, package install, server or remote assets are required to open it.", "",
    "## Files",
    "- index.html — the complete responsive website source.",
    "- project.json — editable project settings; reopen in the same Evans Jep template builder.",
    "- website-brief.txt — your project scope and acceptance checklist.",
    "- README.md — this launch guide.", "",
    "## Use",
    "1. Extract the ZIP into a folder. Open index.html in your browser, including while offline.",
    "2. Edit the HTML and CSS in a text editor, or reopen project.json in the template builder, customize again, and download a new package.",
    "3. Replace generic copy with accurate information and inspect mobile and desktop layouts. Your image, if included, is embedded in the HTML and project settings.",
    "4. Verify the email address is suitable for public use. The exported website opens the visitor's email application; it does not submit a form or guarantee delivery.",
    "5. Confirm that all text and images are authorized for publication, including removal of sensitive image metadata where appropriate.",
    "6. Choose a static hosting service suitable for your intended use and costs. Upload index.html as the public root, or commit only index.html to your own repository and configure your static host.",
    "7. Keep project.json and the requirements brief private unless you intend to disclose them. The host needs only index.html.",
    "8. Configure your own domain only after confirming the host-specific DNS recommendations and preserving email records. Verify HTTPS and test the actual published URL with authorized users.",
    "", "## Boundaries and proposed usage terms",
    "This starter is intended for free customization and use on your own or client website. Confirm the published usage/license terms before redistribution as a template product. Do not imply Evans Jep endorsement. You remain responsible for supplied content, rights, configuration, accessibility and acceptance checks.",
    "The starter does not implement checkout, live inventory, accounts, data collection, hosting, deployment or a maintenance agreement. No sale, booking or delivery is created by download.",
  ].join("\n");
}

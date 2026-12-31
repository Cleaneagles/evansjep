import { brandBriefFields, brandColorFields, brandContrastRows, brandFonts, brandIssues, brandKitVersion, brandMarkNames, brandReverseColor, brandVisualReady, type BrandDraft, readBrandDraft } from "./brand-kit.ts";
import { escapeWebsiteText } from "./website-kit.ts";
import { buildTextArchive, type ArchiveFile } from "./zip-archive.ts";

export const brandAssetTypes = ["logo-primary", "logo-reversed", "logo-monochrome", "brand-mark", "avatar", "favicon", "social-card"] as const;
export type BrandAssetType = (typeof brandAssetTypes)[number];
export const brandAssetNames: Record<BrandAssetType, string> = {
  "logo-primary": "Primary logo", "logo-reversed": "Reversed logo", "logo-monochrome": "Monochrome logo",
  "brand-mark": "Standalone mark", avatar: "Profile avatar", favicon: "Favicon", "social-card": "Social card",
};
const e = escapeWebsiteText;
function mark(draft: BrandDraft, color: string, x: number, y: number, size: number): string {
  const scale = size / 200;
  const initials = e(draft.identity.initials.trim().toUpperCase());
  const initialsSize = initials.length === 3 ? 50 : initials.length === 2 ? 65 : 82;
  const paths = draft.mark === "aperture"
    ? '<path d="M22 100 100 22 139 61 100 100 61 61 43 79 82 118 43 157 22 136Z" fill="currentColor"/><path d="m178 100-78 78-39-39 39-39 39 39 18-18-39-39 39-39 21 21Z" fill="currentColor"/>'
    : draft.mark === "orbit"
      ? '<circle cx="100" cy="100" r="72" fill="none" stroke="currentColor" stroke-width="16" stroke-dasharray="330 123" transform="rotate(-45 100 100)"/><path d="M100 42v116M42 100h116" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="157" cy="46" r="18" fill="currentColor"/>'
      : `<rect x="15" y="15" width="170" height="170" rx="36" fill="none" stroke="currentColor" stroke-width="9"/><path d="M37 151h126" fill="none" stroke="currentColor" stroke-width="5"/><text x="100" y="115" text-anchor="middle" font-family="${e(brandFonts[draft.typography].heading)}" font-size="${initialsSize}" font-weight="700" fill="currentColor">${initials}</text>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})" color="${color}">${paths}</g>`;
}

function textSize(value: string, width: number, max: number): number {
  return Math.min(max, Math.floor(width / Math.max(1, Array.from(value).length * 1.1)));
}
function wordmark(draft: BrandDraft, x: number, y: number, width: number, color: string, maxSize: number): string {
  const name = draft.identity.name.trim();
  const tagline = draft.identity.tagline.trim();
  const size = textSize(name, width, maxSize);
  const taglineSize = textSize(tagline, width, Math.round(maxSize * 0.38));
  const fonts = brandFonts[draft.typography];
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${e(fonts.heading)}" font-size="${size}" font-weight="700">${e(name)}</text>${tagline ? `<text x="${x}" y="${y + Math.max(32, size * 0.7)}" fill="${color}" font-family="${e(fonts.body)}" font-size="${taglineSize}">${e(tagline)}</text>` : ""}`;
}

export function brandAssetSvg(raw: BrandDraft, type: BrandAssetType): string {
  const draft = readBrandDraft(raw);
  if (!draft || !brandVisualReady(draft) || !brandAssetTypes.includes(type)) throw new Error("Complete the visual identity before generating assets.");
  const { primary, surface } = draft.colors;
  const reverse = brandReverseColor(primary);
  const title = `${draft.identity.name.trim()} — ${brandAssetNames[type]}`;
  let width = 1200;
  let height = 300;
  let content: string;
  if (type === "avatar" || type === "favicon" || type === "brand-mark") {
    const transparent = type === "brand-mark";
    width = type === "avatar" ? 1024 : type === "favicon" ? 128 : 512;
    height = width;
    const size = Math.round(width * 0.72);
    const inset = Math.round((width - size) / 2);
    content = `${transparent ? "" : `<rect width="${width}" height="${height}" fill="${primary}" />`}${mark(draft, transparent ? primary : reverse, inset, inset, size)}`;
  } else if (type === "social-card") {
    width = 1200; height = 630;
    content = `<rect width="1200" height="630" fill="${primary}"/><path d="M60 570H1140" stroke="${reverse}" stroke-width="3"/>${mark(draft, reverse, 62, 62, 190)}${wordmark(draft, 74, 415, 1048, reverse, 110)}`;
  } else {
    const bg = type === "logo-primary" ? surface : type === "logo-reversed" ? primary : "";
    const color = type === "logo-primary" ? primary : type === "logo-reversed" ? reverse : "#000000";
    content = `${bg ? `<rect width="1200" height="300" fill="${bg}"/>` : ""}${mark(draft, color, 32, 48, 204)}${wordmark(draft, 270, draft.identity.tagline.trim() ? 140 : 174, 880, color, 82)}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="asset-title"><title id="asset-title">${e(title)}</title>${content}</svg>`;
}

export function brandSvgDataUri(svg: string): string { return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; }

function contrastCsv(draft: BrandDraft): string {
  const rows = brandContrastRows(draft.colors) || [];
  return ["Colour pair,Foreground,Background,Contrast ratio,Normal text 4.5 to 1,Large text 3 to 1",
    ...rows.map((row) => [row.label, row.foreground.toUpperCase(), row.background.toUpperCase(), row.ratio.toFixed(2), row.normalText ? "Pass" : "Fail", row.largeText ? "Pass" : "Fail"].join(","))].join("\r\n") + "\r\n";
}

export function brandTokens(draft: BrandDraft) {
  return {
    version: brandKitVersion,
    color: { ...Object.fromEntries(brandColorFields.map(({ id }) => [id, draft.colors[id].toUpperCase()])), onPrimary: brandReverseColor(draft.colors.primary) },
    typography: { heading: brandFonts[draft.typography].heading, body: brandFonts[draft.typography].body },
    layout: { spaceUnitPx: 8, minimumLogoHeightPx: 48, minimumMarkHeightPx: 24 },
  };
}

function guidelines(draft: BrandDraft): string {
  const tokens = brandTokens(draft);
  const rows = brandContrastRows(draft.colors) || [];
  const colorRows = brandColorFields.map(({ id, label }) => `<li><span class="swatch" style="background:${draft.colors[id]}"></span><strong>${label}</strong> ${e(draft.colors[id].toUpperCase())}</li>`).join("");
  const brief = brandBriefFields.map(({ id, label }) => `<h3>${e(label)}</h3><p class="preserve">${e(draft.brief[id].trim())}</p>`).join("");
  const checks = rows.map((row) => `<tr><th scope="row">${e(row.label)}</th><td>${row.ratio.toFixed(2)}:1</td><td>${row.normalText ? "Pass" : "Fail — do not use for normal text"}</td><td>${row.largeText ? "Pass" : "Fail"}</td></tr>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${e(draft.identity.name.trim())} — Brand guidelines</title><style>*{box-sizing:border-box}body{margin:auto;padding:clamp(1rem,4vw,3rem);max-width:75rem;font:16px/1.65 Arial,sans-serif;color:#182729;background:#f7f8f6;overflow-wrap:anywhere}header,section{padding:clamp(1rem,4vw,2rem);margin:0 0 1rem;background:#fff;border:1px solid #b5c5c0}h1,h2{font-family:Georgia,serif;line-height:1.15}h1{font-size:clamp(2rem,5vw,4rem)}img{width:100%;height:auto;display:block}figure{margin:0;border:1px solid #b5c5c0}figcaption{padding:.7rem}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}.palette{padding:0;list-style:none;display:grid;gap:.7rem}.palette li{display:grid;grid-template-columns:3rem 1fr;align-items:center;gap:.65rem}.swatch{width:3rem;height:3rem;border:1px solid #687a76;grid-row:span 2}.preserve{white-space:pre-wrap}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:clamp(.7rem,1.7vw,.95rem)}th,td{padding:.45rem;border:1px solid #c3cfca;text-align:left;vertical-align:top}.specimen{font-family:${tokens.typography.heading};font-size:2rem;font-weight:700}.sample-body{font-family:${tokens.typography.body}}</style></head><body><header><h1>${e(draft.identity.name.trim())}</h1><p>${e(draft.identity.tagline.trim())}</p><p>Working brand guidelines · Review before public use</p></header><section><h2>Visual identity</h2><p>Mark direction: ${brandMarkNames[draft.mark]}. Use the primary logo on its supplied background; use reversed artwork on its supplied primary background. Keep generous clear space; use the symbol at small sizes and test actual readability. Do not stretch, rotate or invent new colours.</p><div class="grid"><figure><img src="${brandSvgDataUri(brandAssetSvg(draft, "logo-primary"))}" alt="Primary brand logo"><figcaption>Primary logo</figcaption></figure><figure><img src="${brandSvgDataUri(brandAssetSvg(draft, "logo-reversed"))}" alt="Reversed brand logo"><figcaption>Reversed logo</figcaption></figure><figure><img src="${brandSvgDataUri(brandAssetSvg(draft, "avatar"))}" alt="Profile avatar"><figcaption>Profile avatar</figcaption></figure><figure><img src="${brandSvgDataUri(brandAssetSvg(draft, "social-card"))}" alt="Social card"><figcaption>Social card</figcaption></figure></div></section><section><h2>Colour palette</h2><ul class="palette">${colorRows}</ul><h3>Contrast checks</h3><table><thead><tr><th scope="col">Colour pair</th><th scope="col">Ratio</th><th scope="col">Normal text</th><th scope="col">Large text</th></tr></thead><tbody>${checks}</tbody></table><p>Ratios use WCAG relative luminance. Normal text requires at least 4.5:1; large text at least 3:1. Checks address only these solid colour pairs and are not a site-wide accessibility certification. Accent may be decorative if text contrast fails.</p></section><section><h2>Typography and layout</h2><p class="specimen">${e(draft.identity.name.trim())}</p><p class="sample-body">Heading: ${e(tokens.typography.heading)}. Body: ${e(tokens.typography.body)}.</p><p>Use an 8px spacing step; start at 48px logo height and 24px symbol height, then check legibility. Font families are common installed system fonts, not bundled fonts or outlined lettering.</p></section><section><h2>Private positioning notes</h2>${brief}<p>Keep this section private unless all notes are approved for sharing.</p></section><section><h2>Before launch</h2><ul><li>Confirm legal name, trademark availability and rights independently; this is not a clearance search.</li><li>Check avatar crops, print quality, contrast, alternative text and actual font rendering.</li><li>Protect private project files. Use only the public logo and token assets you intend to share.</li><li>Save the editable project and keep a consistent identity across channels.</li></ul></section></body></html>`;
}

export function brandPackageFiles(raw: BrandDraft): ArchiveFile[] {
  const draft = readBrandDraft(raw);
  if (!draft || brandIssues(draft).length) throw new Error("Complete the positioning and colour checks before exporting.");
  const tokens = brandTokens(draft);
  const css = `/* Editable brand design tokens */\n:root {\n${Object.entries(tokens.color).map(([key, value]) => `  --brand-${key === "onPrimary" ? "on-primary" : key}: ${value};`).join("\n")}\n  --brand-heading-font: ${tokens.typography.heading};\n  --brand-body-font: ${tokens.typography.body};\n  --brand-space-unit: 8px;\n}\n`;
  return [
    ...brandAssetTypes.map((type) => ({ name: `${type}.svg`, text: brandAssetSvg(draft, type) })),
    { name: "brand-guidelines.html", text: guidelines(draft) },
    { name: "design-tokens.json", text: `${JSON.stringify(tokens, null, 2)}\n` },
    { name: "brand-tokens.css", text: css },
    { name: "contrast-checks.csv", text: contrastCsv(draft) },
    { name: "project.json", text: `${JSON.stringify(draft, null, 2)}\n` },
    { name: "README.md", text: "# Brand Identity Launch Kit\n\nOpen brand-guidelines.html offline. Seven SVG assets are editable, use fixed original starter mark geometries and include your brand's supplied identity text; they have no remote resources. Fonts are common system families and actual text rendering may differ by device. Use PNG downloads offered by the editor for fixed raster delivery, or convert the SVG with your own local graphics tool.\n\nThe palette, CSS and JSON tokens can be adapted to your site. Contrast checks are only the stated solid pairs. Keep project.json and private positioning notes out of public distribution. Mark geometries can be shared by other users of this starter; no exclusivity, uniqueness, trademark clearance or registration is promised. Review your name, mark and intended use with appropriate qualified sources before launch.\n\nFree starter for independent preparation; confirm published usage and redistribution terms before reselling the kit as a product.\n" },
  ];
}

export function buildBrandArchive(draft: BrandDraft): Uint8Array<ArrayBuffer> {
  return buildTextArchive(brandPackageFiles(draft));
}

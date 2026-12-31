export const brandKitVersion = 1;
export const brandProjectBytes = 64 * 1024;
export const brandMarks = ["monogram", "aperture", "orbit"] as const;
export const brandTypography = ["editorial", "modern", "technical"] as const;
export type BrandMark = (typeof brandMarks)[number];
export type BrandTypography = (typeof brandTypography)[number];

export const brandIdentityFields = [
  { id: "name", label: "Brand name", max: 48 },
  { id: "initials", label: "Brand initials", max: 3 },
  { id: "tagline", label: "Tagline (optional)", max: 72 },
] as const;
export type BrandIdentityKey = (typeof brandIdentityFields)[number]["id"];
export const brandBriefFields = [
  { id: "audience", label: "Who you serve", max: 600 },
  { id: "promise", label: "What you promise", max: 600 },
  { id: "values", label: "Values and principles", max: 500 },
  { id: "voice", label: "Voice and writing style", max: 500 },
  { id: "positioning", label: "Position in the market", max: 600 },
] as const;
export type BrandBriefKey = (typeof brandBriefFields)[number]["id"];
export const brandColorFields = [
  { id: "primary", label: "Primary brand colour" },
  { id: "accent", label: "Accent colour" },
  { id: "surface", label: "Background colour" },
  { id: "ink", label: "Body text colour" },
] as const;
export type BrandColorKey = (typeof brandColorFields)[number]["id"];
export type BrandDraft = {
  kind: "brand";
  version: typeof brandKitVersion;
  identity: Record<BrandIdentityKey, string>;
  brief: Record<BrandBriefKey, string>;
  colors: Record<BrandColorKey, string>;
  mark: BrandMark;
  typography: BrandTypography;
};

export const brandFonts: Record<BrandTypography, { heading: string; body: string; label: string }> = {
  editorial: { heading: "Georgia, 'Times New Roman', serif", body: "Arial, Helvetica, sans-serif", label: "Editorial · classic serif" },
  modern: { heading: "Arial, Helvetica, sans-serif", body: "Arial, Helvetica, sans-serif", label: "Modern · clear sans serif" },
  technical: { heading: "'Courier New', Courier, monospace", body: "Arial, Helvetica, sans-serif", label: "Technical · precise monospace" },
};
export const brandMarkNames: Record<BrandMark, string> = { monogram: "Framed initials", aperture: "Open aperture", orbit: "Orbit" };
export const brandPalettes = [
  { label: "Mineral", colors: { primary: "#183940", accent: "#A74B32", surface: "#FFFFFF", ink: "#111519" } },
  { label: "Heritage", colors: { primary: "#42282B", accent: "#8E471D", surface: "#F9F4E9", ink: "#29221E" } },
  { label: "Studio", colors: { primary: "#263F74", accent: "#7255A3", surface: "#F3F5FA", ink: "#161F31" } },
] as const;

export function createBrandDraft(): BrandDraft {
  return {
    kind: "brand", version: brandKitVersion,
    identity: { name: "", initials: "", tagline: "" },
    brief: { audience: "", promise: "", values: "", voice: "", positioning: "" },
    colors: { ...brandPalettes[0].colors }, mark: "monogram", typography: "modern",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function safeText(value: unknown, max: number, multiline = false): value is string {
  return typeof value === "string" && value.length <= max &&
    !/[\uD800-\uDFFF\uFFFE\uFFFF]/u.test(value) &&
    !Array.from(value).some((character) => {
      const code = character.charCodeAt(0);
      return code === 127 || (code < 32 && !(multiline && [9, 10, 13].includes(code)));
    });
}

export function readBrandDraft(raw: unknown): BrandDraft | undefined {
  if (!isRecord(raw) || raw.kind !== "brand" || raw.version !== brandKitVersion ||
      !isRecord(raw.identity) || !isRecord(raw.brief) || !isRecord(raw.colors) ||
      !brandMarks.some((mark) => mark === raw.mark) || !brandTypography.some((type) => type === raw.typography)) return undefined;
  const result = createBrandDraft();
  result.mark = raw.mark as BrandMark;
  result.typography = raw.typography as BrandTypography;
  for (const field of brandIdentityFields) {
    const value = raw.identity[field.id];
    if (!safeText(value, field.max)) return undefined;
    result.identity[field.id] = value;
  }
  for (const field of brandBriefFields) {
    const value = raw.brief[field.id];
    if (!safeText(value, field.max, true)) return undefined;
    result.brief[field.id] = value;
  }
  for (const field of brandColorFields) {
    const value = raw.colors[field.id];
    if (!safeText(value, 7)) return undefined;
    result.colors[field.id] = value;
  }
  return result;
}

export function validBrandColor(value: string): boolean { return /^#[0-9a-f]{6}$/i.test(value); }

function luminance(value: string): number {
  if (!validBrandColor(value)) throw new Error("Invalid hex colour.");
  const channels = [1, 3, 5].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const [red, green, blue] = channels.map((component) => component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function brandContrast(a: string, b: string): number {
  const levels = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (levels[0] + 0.05) / (levels[1] + 0.05);
}

export function brandReverseColor(background: string): "#FFFFFF" | "#000000" {
  return brandContrast("#FFFFFF", background) >= brandContrast("#000000", background) ? "#FFFFFF" : "#000000";
}

export function brandContrastRows(colors: BrandDraft["colors"]) {
  if (!brandColorFields.every(({ id }) => validBrandColor(colors[id]))) return undefined;
  const reverse = brandReverseColor(colors.primary);
  return [
    { label: "Body text on background", foreground: colors.ink, background: colors.surface, required: true },
    { label: "Primary text on background", foreground: colors.primary, background: colors.surface, required: true },
    { label: "Accent text on background", foreground: colors.accent, background: colors.surface, required: false },
    { label: "Reversed text on primary", foreground: reverse, background: colors.primary, required: true },
  ].map((row) => {
    const ratio = brandContrast(row.foreground, row.background);
    return { ...row, ratio, normalText: ratio >= 4.5, largeText: ratio >= 3 };
  });
}

export function brandVisualReady(raw: BrandDraft): boolean {
  const draft = readBrandDraft(raw);
  return !!draft && !!draft.identity.name.trim() && /^[A-Z0-9]{1,3}$/i.test(draft.identity.initials.trim()) &&
    brandColorFields.every(({ id }) => validBrandColor(draft.colors[id]));
}

export function brandIssues(raw: BrandDraft): string[] {
  const draft = readBrandDraft(raw);
  if (!draft) return ["The project contains unsupported or oversized data."];
  const issues: string[] = [];
  if (!draft.identity.name.trim()) issues.push("Enter the brand name.");
  if (!/^[A-Z0-9]{1,3}$/i.test(draft.identity.initials.trim())) issues.push("Enter one to three letters A–Z or digits for the initials.");
  for (const field of brandBriefFields) if (!draft.brief[field.id].trim()) issues.push(`${field.label}: complete this field.`);
  for (const field of brandColorFields) if (!validBrandColor(draft.colors[field.id])) issues.push(`${field.label}: use a six-digit hex colour, for example #183940.`);
  for (const row of brandContrastRows(draft.colors) || []) if (row.required && !row.normalText) issues.push(`${row.label}: choose colours with at least 4.5:1 contrast.`);
  return issues;
}

export function brandFileName(draft: BrandDraft): string {
  return draft.identity.name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/g, "") || "brand";
}

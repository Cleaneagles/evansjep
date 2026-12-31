import assert from "node:assert/strict";
import test from "node:test";
import { brandContrast, brandContrastRows, brandFileName, brandIssues, brandPalettes, brandReverseColor, brandVisualReady, createBrandDraft, readBrandDraft, validBrandColor } from "../lib/brand-kit.ts";
import { brandAssetSvg, brandAssetTypes, brandPackageFiles, brandSvgDataUri, brandTokens, buildBrandArchive } from "../lib/brand-kit-assets.ts";

function sample() {
  const draft = createBrandDraft();
  draft.identity = { name: "Harbor & Foundry", initials: "HF", tagline: "Work with intention" };
  draft.brief = { audience: "Independent retailers", promise: "Useful tools", values: "Care and responsibility", voice: "Concise language", positioning: "PRIVATE STRATEGY — test market" };
  return draft;
}

test("blank draft has no invented identity and incomplete drafts can be saved", () => {
  const draft = createBrandDraft();
  assert.equal(draft.identity.name, "");
  assert.equal(draft.brief.audience, "");
  assert.deepEqual(readBrandDraft(draft), draft);
  assert.ok(brandIssues(draft).length >= 7);
  assert.equal(brandVisualReady(draft), false);
  assert.throws(() => buildBrandArchive(draft));
});

test("known schema imports rebuild exact keys and reject malformed or oversized fields", () => {
  const draft = sample();
  for (const raw of [
    { ...draft, version: 2 }, { ...draft, kind: "commerce" }, { ...draft, mark: "custom-script" }, { ...draft, typography: "remote-font" },
    { ...draft, identity: { ...draft.identity, name: "x".repeat(49) } },
    { ...draft, identity: { ...draft.identity, name: "x\ud800" } },
    { ...draft, identity: { ...draft.identity, name: "first\nsecond" } },
    { ...draft, colors: { ...draft.colors, primary: "url(evil)" } },
    { ...draft, brief: { ...draft.brief, audience: "x".repeat(601) } },
  ]) assert.equal(readBrandDraft(raw), undefined);
  assert.deepEqual(readBrandDraft({ ...draft, hidden: "drop", identity: { ...draft.identity, key: "drop" } }), draft);
  const hostile = sample(); hostile.colors.primary = "#GGGGGG";
  assert.equal(readBrandDraft(hostile)?.colors.primary, "#GGGGGG");
  assert.equal(brandVisualReady(hostile), false);
});

test("contrast calculation matches reference pairs and reverses to the better black or white", () => {
  assert.equal(brandContrast("#FFFFFF", "#000000"), 21);
  assert.equal(brandContrast("#FFFFFF", "#FFFFFF"), 1);
  assert.ok(brandContrast("#777777", "#FFFFFF") < 4.5);
  assert.ok(brandContrast("#767676", "#FFFFFF") > 4.5);
  assert.equal(brandReverseColor("#183940"), "#FFFFFF");
  assert.equal(brandReverseColor("#F4F4F4"), "#000000");
  assert.equal(validBrandColor("#1f79ac"), true);
  for (const invalid of ["#123", "javascript:", "red", "#FFFFFG"]) assert.equal(validBrandColor(invalid), false);
  assert.throws(() => brandContrast("red", "#FFFFFF"));
  for (const palette of brandPalettes) assert.ok(brandContrastRows(palette.colors)?.filter(row => row.required).every(row => row.normalText));
});

test("required contrast failures block export; optional accent failure remains explicit", () => {
  const draft = sample();
  draft.colors.primary = draft.colors.surface;
  assert.ok(brandIssues(draft).some(issue => issue.includes("Primary text on background")));
  assert.throws(() => brandPackageFiles(draft));
  draft.colors.primary = "#183940";
  draft.colors.accent = draft.colors.surface;
  assert.equal(brandIssues(draft).length, 0);
  assert.equal(brandContrastRows(draft.colors)?.find(row => !row.required)?.normalText, false);
  assert.ok(brandPackageFiles(draft).find(file => file.name === "contrast-checks.csv")?.text.includes("Fail,Fail"));
});

test("all seven SVGs contain actual escaped identity text, fixed geometry and no private brief", () => {
  const draft = sample();
  draft.identity.name = '<script>Brand & "Co"</script>';
  const assets = brandAssetTypes.map(type => brandAssetSvg(draft, type));
  for (const svg of assets) {
    assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
    assert.ok(svg.includes("&lt;script&gt;"));
    assert.ok(!svg.includes("<script>"));
    assert.ok(!svg.includes("PRIVATE STRATEGY"));
    assert.ok(!svg.includes("href="));
    assert.match(svg, /<title id="asset-title">/);
    assert.equal(decodeURIComponent(brandSvgDataUri(svg).split(",")[1]), svg);
  }
  assert.match(brandAssetSvg(draft, "logo-primary"), /width="1200" height="300"/);
  assert.match(brandAssetSvg(draft, "avatar"), /width="1024" height="1024"/);
  assert.match(brandAssetSvg(draft, "social-card"), /width="1200" height="630"/);
  const monogram = brandAssetSvg(draft, "avatar");
  draft.mark = "orbit";
  assert.notEqual(brandAssetSvg(draft, "avatar"), monogram);
  draft.mark = "aperture";
  assert.match(brandAssetSvg(draft, "avatar"), /M22 100/);
});

test("tokens, guidelines and actual ZIP have correct output and deterministic contents", () => {
  const draft = sample();
  const tokens = brandTokens(draft);
  assert.equal(tokens.color.primary, draft.colors.primary);
  assert.equal(tokens.color.onPrimary, "#FFFFFF");
  assert.equal(brandFileName(draft), "harbor-foundry");
  const files = brandPackageFiles(draft);
  assert.equal(files.length, 13);
  assert.ok(files.find(file => file.name === "brand-guidelines.html")?.text.includes("PRIVATE STRATEGY"));
  assert.ok(files.find(file => file.name === "brand-guidelines.html")?.text.includes("data:image/svg+xml"));
  assert.ok(files.find(file => file.name === "brand-tokens.css")?.text.includes("--brand-primary: #183940;"));
  assert.ok(!files.find(file => file.name === "design-tokens.json")?.text.includes("PRIVATE STRATEGY"));
  assert.deepEqual(JSON.parse(files.find(file => file.name === "project.json")?.text || ""), draft);
  const bytes = Buffer.from(buildBrandArchive(draft));
  assert.deepEqual(bytes, Buffer.from(buildBrandArchive(draft)));
  const names: string[] = [];
  let offset = 0;
  while (bytes.readUInt32LE(offset) === 0x04034b50) {
    const size = bytes.readUInt32LE(offset + 18);
    const length = bytes.readUInt16LE(offset + 26);
    const name = bytes.toString("utf8", offset + 30, offset + 30 + length);
    const start = offset + 30 + length + bytes.readUInt16LE(offset + 28);
    assert.equal(bytes.toString("utf8", start, start + size), files.find(file => file.name === name)?.text);
    names.push(name); offset = start + size;
  }
  assert.deepEqual(names, files.map(file => file.name));
  assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
});

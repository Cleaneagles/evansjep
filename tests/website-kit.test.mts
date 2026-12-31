import assert from "node:assert/strict";
import test from "node:test";
import {
  createWebsiteDraft, findWebsiteTemplate, readWebsiteDraft, renderWebsite,
  validWebsiteEmail, validWebsiteImage, websiteDraftIssues, websiteFileName,
  websiteTemplates, websiteThemes,
} from "../lib/website-kit.ts";
import { buildWebsiteArchive, websitePackageFiles } from "../lib/website-kit-archive.ts";

const template = websiteTemplates[0];
const tinyPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jpNcAAAAASUVORK5CYII=";

test("three distinct registered templates produce complete independent websites", () => {
  assert.equal(websiteTemplates.length, 3);
  assert.equal(new Set(websiteTemplates.map((t) => t.id)).size, 3);
  assert.equal(findWebsiteTemplate("unknown"), undefined);
  for (const t of websiteTemplates) {
    const draft = createWebsiteDraft(t);
    assert.deepEqual(websiteDraftIssues(draft), []);
    const html = renderWebsite(t, draft, "export");
    assert.ok(html.startsWith("<!doctype html>"));
    assert.ok(html.includes(`<body class="${t.id}">`));
    assert.ok(html.includes(t.headline));
    assert.ok(html.includes('href="#contact"'));
    assert.ok(html.includes('id="contact"'));
    assert.ok(html.includes("@media"));
    assert.doesNotMatch(html, /<script\b|<form\b|https?:\/\/|href="mailto:/i);
  }
  assert.equal(Object.keys(websiteThemes).length, 4);
});

test("preview and export share edited content without activating preview email", () => {
  const draft = { ...createWebsiteDraft(template), name: "North Studio", headline: "A clearer direction", theme: "blue" as const, email: "hello@example.test" };
  const preview = renderWebsite(template, draft);
  const exported = renderWebsite(template, draft, "export");
  for (const html of [preview, exported]) {
    assert.ok(html.includes("North Studio"));
    assert.ok(html.includes("A clearer direction"));
    assert.ok(html.includes("hello@example.test"));
    assert.ok(html.includes(websiteThemes.blue.accent));
  }
  assert.ok(preview.includes('name="robots"'));
  assert.ok(preview.includes('href="about:srcdoc#contact"'));
  assert.doesNotMatch(preview, /href="mailto:/);
  assert.ok(exported.includes('href="mailto:hello@example.test"'));
  assert.ok(!exported.includes('name="robots"'));
});

test("user text remains literal and unsafe contact values cannot become links", () => {
  const draft = { ...createWebsiteDraft(template), name: '<script>alert("test")</script>', introduction: '"><img src=x onerror=alert(1)>', email: "hello@example.test?bcc=other@example.test" };
  const html = renderWebsite(template, draft, "export");
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&lt;img"));
  assert.doesNotMatch(html, /<script\b|<img\b|href="mailto:/);
  assert.ok(websiteDraftIssues(draft).length);
  for (const email of ["javascript:alert(1)", "hello@example.test?subject=x", "hello@example.test\r\nBcc:other@example.test", "a@localhost", "a@example.test,other@example.test"]) {
    assert.equal(validWebsiteEmail(email), false);
  }
  assert.equal(validWebsiteEmail("hello+design@example.test"), true);
});

test("project import checks type, version, template, theme, size and item structure", () => {
  const draft = createWebsiteDraft(template);
  assert.deepEqual(readWebsiteDraft({ ...draft, ignored: "<script>" }, template), draft);
  for (const invalid of [null, [], { ...draft, version: 7 }, { ...draft, template: "unknown" }, { ...draft, theme: "constructor" }, { ...draft, name: 12 }, { ...draft, headline: "a".repeat(121) }, { ...draft, items: [] }, { ...draft, items: [null, null, null] }, { ...draft, image: "https://example.test/photo.png" }]) {
    assert.equal(readWebsiteDraft(invalid, template), undefined);
  }
  assert.equal(readWebsiteDraft(draft, websiteTemplates[1]), undefined);
  assert.throws(() => buildWebsiteArchive(template, { ...draft, name: " " }));
  assert.throws(() => buildWebsiteArchive(template, { ...draft, email: "invalid" }));
});

test("raster image is restricted and requires an accessible description", () => {
  assert.equal(validWebsiteImage(tinyPng), true);
  assert.equal(validWebsiteImage("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="), false);
  assert.equal(validWebsiteImage("data:image/png;base64,YWJjZGVmZ2hpamts"), false);
  const draft = { ...createWebsiteDraft(template), image: tinyPng };
  assert.ok(websiteDraftIssues(draft).length);
  draft.imageAlt = "A small graphic";
  assert.deepEqual(websiteDraftIssues(draft), []);
  assert.ok(renderWebsite(template, draft, "export").includes('alt="A small graphic"'));
  assert.equal(websiteFileName({ ...draft, name: "  North Studio!  " }), "north-studio");
  assert.equal(websiteFileName({ ...draft, name: "!!!" }), template.id);
});

test("archive contains actual website, exact restored settings, brief and guide", () => {
  for (const t of websiteTemplates) {
    const draft = { ...createWebsiteDraft(t), name: "Original project", email: "hello@example.test" };
    const files = websitePackageFiles(t, draft);
    const bytes = Buffer.from(buildWebsiteArchive(t, draft));
    const extracted = new Map<string, string>();
    let offset = 0;
    while (bytes.readUInt32LE(offset) === 0x04034b50) {
      assert.equal(bytes.readUInt16LE(offset + 8), 0);
      const size = bytes.readUInt32LE(offset + 18);
      const nameLength = bytes.readUInt16LE(offset + 26);
      const extraLength = bytes.readUInt16LE(offset + 28);
      const name = bytes.toString("utf8", offset + 30, offset + 30 + nameLength);
      const start = offset + 30 + nameLength + extraLength;
      extracted.set(name, bytes.toString("utf8", start, start + size));
      offset = start + size;
    }
    assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
    assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
    assert.equal(bytes.readUInt16LE(bytes.length - 12), 4);
    assert.deepEqual([...extracted.keys()], ["index.html", "project.json", "website-brief.txt", "README.md"]);
    for (const file of files) assert.equal(extracted.get(file.name), file.text);
    assert.deepEqual(JSON.parse(extracted.get("project.json") || ""), draft);
    assert.ok(extracted.get("website-brief.txt")?.includes("Original project"));
    assert.ok(extracted.get("README.md")?.includes("static hosting"));
    assert.deepEqual(buildWebsiteArchive(t, draft), buildWebsiteArchive(t, draft));
  }
});

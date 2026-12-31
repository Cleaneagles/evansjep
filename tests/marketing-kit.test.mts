import assert from "node:assert/strict";
import test from "node:test";
import { assembleMarketingPost, completeMarketingCopy, createMarketingDraft, generateMarketingSchedule, marketingFileName, marketingIssues, marketingMetricIssues, marketingPerformance, marketingSlug, marketingTrackingLink, newMarketingMetric, parseMarketingCount, readMarketingDraft, validMarketingDate, validMarketingDestination, validMarketingTime } from "../lib/marketing-kit.ts";
import { buildMarketingArchive, foldCalendarLine, marketingCalendar, marketingPackageFiles } from "../lib/marketing-kit-archive.ts";

function fixture() {
  const draft = createMarketingDraft();
  draft.campaign = { name: "New Workshop", audience: "Independent creators", offer: "A practical resource", goal: "Measure interest", success: "Review tracked clicks and confirmed enquiries", destination: "https://example.com/products?keep=value&utm_source=old#details", slug: "new-workshop", start: "2027-01-05" };
  const posts = generateMarketingSchedule(draft.campaign.start, "09:30", 3, 2, ["website", "x"]);
  assert.ok(posts);
  draft.posts = posts;
  Object.assign(draft.posts[0], { title: "A useful resource", caption: "Build your next project.", action: "Explore the resource", status: "ready" });
  draft.metrics = [{ ...newMarketingMetric("website"), budget: "10000", spend: "5000", impressions: "1000", clicks: "100", conversions: "10", revenue: "15000" }];
  return draft;
}

test("blank and incomplete projects save without invented campaign outcomes", () => {
  const draft = createMarketingDraft();
  assert.equal(draft.campaign.name, "");
  assert.equal(draft.metrics[0].revenue, "");
  assert.deepEqual(readMarketingDraft(draft), draft);
  assert.ok(marketingIssues(draft).length > 5);
  assert.throws(() => buildMarketingArchive(draft));
});

test("schema rejects malformed dates, duplicate records and unknown channel IDs; invalid editable drafts remain restorable", () => {
  const draft = fixture();
  const wrong = [
    { ...draft, version: 2 }, { ...draft, kind: "brand" },
    { ...draft, posts: [draft.posts[0], draft.posts[0]] },
    { ...draft, posts: Array(15).fill(draft.posts[0]) }, { ...draft, metrics: [] },
    { ...draft, metrics: [draft.metrics[0], draft.metrics[0]] },
    { ...draft, posts: [{ ...draft.posts[0], channel: "unknown" }] },
    { ...draft, campaign: { ...draft.campaign, name: "N".repeat(81) } },
    { ...draft, campaign: { ...draft.campaign, name: "N\ud800" } },
  ];
  for (const value of wrong) assert.equal(readMarketingDraft(value), undefined);
  assert.deepEqual(readMarketingDraft({ ...draft, extra: "discard" }), draft);
  const invalidDateDraft = fixture(); invalidDateDraft.posts[0].date = "2027-02-30";
  assert.ok(readMarketingDraft(invalidDateDraft));
  assert.match(marketingIssues(invalidDateDraft).join("\n"), /choose a valid date/);
});

test("schedule uses calendar dates across month boundaries, leap years and explicit local times", () => {
  assert.equal(validMarketingDate("2028-02-29"), true);
  for (const date of ["2027-02-29", "2100-02-29", "2027-13-01", "2027-01-32", "1999-12-31"]) assert.equal(validMarketingDate(date), false);
  assert.equal(validMarketingTime("23:59"), true);
  assert.equal(validMarketingTime("24:00"), false);
  const slots = generateMarketingSchedule("2028-02-28", "08:00", 4, 1, ["x", "email"]);
  assert.deepEqual(slots?.map(post => [post.date, post.channel]), [["2028-02-28", "x"], ["2028-02-29", "email"], ["2028-03-01", "x"], ["2028-03-02", "email"]]);
  assert.equal(generateMarketingSchedule("2100-12-31", "08:00", 2, 1, ["x"]), undefined);
  assert.equal(generateMarketingSchedule("2027-01-01", "08:00", 15, 1, ["x"]), undefined);
  assert.equal(generateMarketingSchedule("2027-01-01", "08:00", 1, 1, ["x", "x"]), undefined);
});

test("UTM builder preserves existing parameters and fragments and overwrites duplicate tracking keys", () => {
  const draft = fixture();
  const first = marketingTrackingLink(draft, draft.posts[0]);
  const next = marketingTrackingLink(draft, draft.posts[1]);
  assert.ok(first && next && first !== next);
  const parsed = new URL(first);
  assert.equal(parsed.searchParams.get("keep"), "value");
  assert.equal(parsed.searchParams.get("utm_source"), "website");
  assert.equal(parsed.searchParams.getAll("utm_source").length, 1);
  assert.equal(parsed.searchParams.get("utm_campaign"), "new-workshop");
  assert.equal(parsed.searchParams.get("utm_content"), "post-1");
  assert.equal(parsed.hash, "#details");
  assert.equal(new URL(next).searchParams.get("utm_source"), "x");
  for (const invalid of ["javascript:alert(1)", "http://example.com", "https://name:password@example.com", "https:example.com", "https://example.com/ /", "https://example.com\\@other.com"]) assert.equal(validMarketingDestination(invalid), false);
  assert.equal(marketingSlug("New Workshop!"), "new-workshop");
  assert.equal(marketingFileName(draft), "new-workshop");
  assert.match(assembleMarketingPost(draft, draft.posts[0]), /A useful resource\n\nBuild your next project\.\n\nExplore the resource/);
  assert.equal(completeMarketingCopy(draft.posts[1]), false);
  assert.equal(marketingIssues(draft).length, 0);
  draft.posts[1].status = "published";
  assert.match(marketingIssues(draft).join("\n"), /complete the headline/);
});

test("recorded numbers calculate correct ratios with integer money and safe missing denominators", () => {
  const draft = fixture();
  const model = marketingPerformance(draft);
  assert.ok(model);
  assert.equal(model.totals.spend, 500000);
  assert.equal(model.ratios.ctr, 10);
  assert.equal(model.ratios.cpc, 5000);
  assert.equal(model.ratios.cpa, 50000);
  assert.equal(model.ratios.cpm, 500000);
  assert.equal(model.ratios.conversionRate, 10);
  assert.equal(model.ratios.roas, 3);
  assert.equal(model.ratios.budgetRemaining, 500000);
  draft.metrics.push(newMarketingMetric("x"));
  const partial = marketingPerformance(draft);
  assert.equal(partial?.coverage.spend, 1);
  assert.equal(partial?.totals.spend, undefined);
  assert.equal(partial?.ratios.roas, undefined);
  assert.equal(partial?.rows[0].ratios.roas, 3);
  Object.assign(draft.metrics[1], { budget: "0", spend: "0", impressions: "0", clicks: "0", conversions: "0", revenue: "0" });
  const full = marketingPerformance(draft);
  assert.equal(full?.ratios.roas, 3);
  assert.equal(full?.rows[1].ratios.ctr, undefined);
  assert.equal(full?.rows[1].values.spend, 0);
  assert.equal(full?.coverage.spend, 2);
  for (const invalid of ["-1", "1.25", "1e3", "1000000000"]) assert.equal(parseMarketingCount(invalid), undefined);
  draft.metrics[1].clicks = "1";
  assert.match(marketingMetricIssues(draft).join("\n"), /cannot exceed the impressions/);
});

test("ICS calendar uses local times, unique stable IDs, actual timestamp and byte-safe folding", () => {
  const draft = fixture();
  draft.posts[0].caption = 'Long, text; escaped \\ and new\nline. ' + "🌍".repeat(100);
  const stamp = new Date("2027-01-01T10:00:00Z");
  const calendar = marketingCalendar(draft, stamp);
  assert.equal(calendar.match(/BEGIN:VEVENT/g)?.length, 3);
  assert.ok(calendar.includes("DTSTAMP:20270101T100000Z"));
  assert.ok(calendar.includes("DTSTART:20270105T093000"));
  assert.ok(calendar.includes("DURATION:PT30M"));
  const unfolded = calendar.replace(/\r\n /g, "");
  assert.match(unfolded, /Draft copy is incomplete/);
  assert.ok(unfolded.includes("Long\\, text\\; escaped \\\\ and new\\nline."));
  assert.ok(!unfolded.includes("ATTENDEE:"));
  assert.ok(!unfolded.includes("BEGIN:VALARM"));
  assert.equal(new Set(unfolded.match(/^UID:.*$/gm)).size, 3);
  for (const line of calendar.split("\r\n")) assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  assert.equal(foldCalendarLine("DESCRIPTION:" + "🌍".repeat(100)).replace(/\r\n /g, ""), "DESCRIPTION:" + "🌍".repeat(100));
});

test("actual package includes dashboard, calendar, project, safe CSV and deterministic bytes for a given timestamp", () => {
  const draft = fixture();
  draft.posts[0].title = '=HYPERLINK("https://example.com")';
  draft.posts[0].caption = '<script>alert("untrusted")</script>';
  const stamp = new Date("2027-01-01T10:00:00Z");
  const outputs = marketingPackageFiles(draft, stamp);
  assert.equal(outputs.length, 10);
  const files = new Map(outputs.map(file => [file.name, file.text]));
  assert.ok(files.get("campaign-dashboard.html")?.includes("&lt;script&gt;"));
  assert.ok(!files.get("campaign-dashboard.html")?.includes("<script>"));
  assert.ok(files.get("content-calendar.csv")?.includes("'=HYPERLINK("));
  assert.ok(files.get("content-calendar.csv")?.includes('""https://example.com""'));
  assert.ok(files.get("budget-performance.csv")?.includes('"Cost per 1,000 impressions"'));
  assert.ok(files.get("budget-performance.csv")?.includes("5000.00"));
  assert.ok(files.get("budget-performance.csv")?.includes("3.00"));
  assert.deepEqual(JSON.parse(files.get("project.json") || ""), draft);
  const bytes = Buffer.from(buildMarketingArchive(draft, stamp));
  assert.deepEqual(bytes, Buffer.from(buildMarketingArchive(draft, stamp)));
  const names: string[] = [];
  let offset = 0;
  while (bytes.readUInt32LE(offset) === 0x04034b50) {
    const size = bytes.readUInt32LE(offset + 18);
    const length = bytes.readUInt16LE(offset + 26);
    const name = bytes.toString("utf8", offset + 30, offset + 30 + length);
    const start = offset + 30 + length + bytes.readUInt16LE(offset + 28);
    assert.equal(bytes.toString("utf8", start, start + size), files.get(name));
    names.push(name); offset = start + size;
  }
  assert.deepEqual(names, outputs.map(file => file.name));
  assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
});

import { formatBusinessMoney } from "./business-kit.ts";
import { assembleMarketingPost, completeMarketingCopy, marketingBriefFields, marketingChannelNames, marketingIssues, marketingMetricFields, marketingPerformance, marketingTrackingLink, type MarketingDraft, type MarketingPost, readMarketingDraft } from "./marketing-kit.ts";
import { escapeWebsiteText } from "./website-kit.ts";
import { buildTextArchive, type ArchiveFile } from "./zip-archive.ts";

export const marketingRatioFields = [
  { id: "ctr", label: "Click-through rate", kind: "percent" },
  { id: "cpc", label: "Cost per click", kind: "money" },
  { id: "cpa", label: "Cost per conversion", kind: "money" },
  { id: "cpm", label: "Cost per 1,000 impressions", kind: "money" },
  { id: "conversionRate", label: "Click conversion rate", kind: "percent" },
  { id: "roas", label: "Return on ad spend", kind: "multiple" },
  { id: "budgetRemaining", label: "Remaining budget", kind: "money" },
] as const;

function csvText(value: string): string { return `"'${value.replaceAll('"', '""')}"`; }
function csvAmount(value: number | undefined, money = false): string { return value === undefined ? "" : money ? (value / 100).toFixed(2) : String(value); }
function csvRatio(value: number | undefined, money: boolean): string { return value === undefined ? "" : (money ? value / 100 : value).toFixed(2); }
function calendarText(value: string): string {
  return value.replaceAll("\\", "\\\\").replace(/\r\n|\r|\n/g, "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
}
// Calendar content lines must stay within 75 octets before CRLF. The leading
// space on continuations counts toward that limit; never split a UTF-8 scalar.
export function foldCalendarLine(value: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let line = "";
  let octets = 0;
  for (const character of value) {
    const bytes = encoder.encode(character).length;
    if (octets + bytes > 75) { lines.push(line); line = " "; octets = 1; }
    line += character;
    octets += bytes;
  }
  lines.push(line);
  return lines.join("\r\n");
}

function campaignHash(draft: MarketingDraft): string {
  let hash = 2166136261;
  for (const byte of new TextEncoder().encode(`${draft.campaign.name}\0${draft.campaign.destination}\0${draft.campaign.slug}`)) hash = Math.imul(hash ^ byte, 16777619);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function calendarEvent(draft: MarketingDraft, post: MarketingPost, stamp: string): string[] {
  const title = post.title.trim() || "Unwritten post";
  return ["BEGIN:VEVENT", `UID:${draft.campaign.slug}-${campaignHash(draft)}-${post.id}@evansjep.invalid`, `DTSTAMP:${stamp}`,
    `DTSTART:${post.date.replaceAll("-", "")}T${post.time.replace(":", "")}00`, "DURATION:PT30M",
    `SUMMARY:${calendarText(`${marketingChannelNames[post.channel]} — ${title}`)}`,
    `DESCRIPTION:${calendarText(`Self-reported status: ${post.status}\n\n${completeMarketingCopy(post) ? assembleMarketingPost(draft, post) : "Draft copy is incomplete. Review the working project."}`)}`,
    "END:VEVENT"];
}
export function marketingCalendar(raw: MarketingDraft, generatedAt = new Date()): string {
  const draft = readMarketingDraft(raw);
  if (!draft || marketingIssues(draft).length || !Number.isFinite(generatedAt.getTime())) throw new Error("Complete the campaign before exporting its calendar.");
  const stamp = generatedAt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Evans Jep//Marketing Launch Kit//EN", "CALSCALE:GREGORIAN", ...draft.posts.flatMap(post => calendarEvent(draft, post, stamp)), "END:VCALENDAR"].map(foldCalendarLine).join("\r\n") + "\r\n";
}

export function marketingDisplayRatio(value: number | undefined, kind: (typeof marketingRatioFields)[number]["kind"], currency: MarketingDraft["currency"]): string {
  if (value === undefined) return "Not available";
  if (kind === "money") return formatBusinessMoney(value, currency);
  return `${value.toFixed(2)}${kind === "percent" ? "%" : "×"}`;
}

function dashboard(draft: MarketingDraft): string {
  const e = escapeWebsiteText;
  const performance = marketingPerformance(draft);
  if (!performance) throw new Error("Invalid marketing metrics.");
  const blurb = marketingBriefFields.map(({ id, label }) => `<h3>${e(label)}</h3><p class="preserve">${e(draft.campaign[id])}</p>`).join("");
  const posts = [...draft.posts].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)).map((post) => `<article><h3>${e(post.title.trim() || "Unwritten post")}</h3><p>${e(post.date)} · ${e(post.time)} local · ${e(marketingChannelNames[post.channel])} · ${e(post.status)} (manual)</p><p>${completeMarketingCopy(post) ? "Complete copy" : "Incomplete draft"}</p><p class="preserve">${e(assembleMarketingPost(draft, post))}</p></article>`).join("");
  const metrics = performance.rows.map(row => `<article><h3>${e(marketingChannelNames[row.channel])}</h3><dl>${marketingMetricFields.map(field => `<div><dt>${e(field.label)}</dt><dd>${row.values[field.id] === undefined ? "Not recorded" : field.money ? e(formatBusinessMoney(row.values[field.id] ?? 0, draft.currency)) : row.values[field.id]}</dd></div>`).join("")}${marketingRatioFields.map(field => `<div><dt>${e(field.label)}</dt><dd>${e(marketingDisplayRatio(row.ratios[field.id], field.kind, draft.currency))}</dd></div>`).join("")}</dl></article>`).join("");
  const totals = marketingMetricFields.map(field => `<div><dt>${e(field.label)} · ${performance.coverage[field.id]}/${performance.rows.length} reporting</dt><dd>${performance.totals[field.id] === undefined ? "Incomplete coverage" : field.money ? e(formatBusinessMoney(performance.totals[field.id] ?? 0, draft.currency)) : performance.totals[field.id]}</dd></div>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${e(draft.campaign.name)} — Campaign dashboard</title><style>*{box-sizing:border-box}body{margin:auto;max-width:76rem;padding:clamp(1rem,4vw,3rem);font:16px/1.65 system-ui,sans-serif;color:#17292a;background:#f3f6f5;overflow-wrap:anywhere}header,section{display:grid;gap:1rem;padding:clamp(1rem,4vw,2rem);margin-bottom:1rem;background:#fff;border:1px solid #a8b9b8}header{background:#183940;color:#fff}h1,h2,h3,p{margin:0}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.15}h1{font-size:clamp(2rem,5vw,4rem)}h2{font-size:clamp(1.5rem,4vw,2.5rem)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:1rem}article{border:1px solid #a8b9b8;padding:1rem;display:grid;gap:.65rem;min-width:0}.preserve{white-space:pre-wrap}dl{margin:0;display:grid;gap:.7rem}dl div{border-bottom:1px solid #c7d4d2;padding-bottom:.5rem}dt{font-size:.85rem;color:#435154}dd{margin:0;font-weight:700}</style></head><body><header><h1>${e(draft.campaign.name)}</h1><p>Private campaign working record · No automatic publication</p></header><main><section><h2>Campaign brief</h2>${blurb}</section><section><h2>Content calendar</h2><p>Local calendar times. Confirm timezone and platform requirements before scheduling. Publication status is entered manually.</p><div class="grid">${posts}</div></section><section><h2>Performance records</h2><p>Manual entries only; use the same measurement period and comparable click-attributed definitions. Currency: ${draft.currency}. Incomplete or undefined ratios are not treated as zero. Cross-channel totals can double count audiences or attributed sales.</p><dl>${totals}${marketingRatioFields.map(field => `<div><dt>${e(field.label)}</dt><dd>${e(marketingDisplayRatio(performance.ratios[field.id], field.kind, draft.currency))}</dd></div>`).join("")}</dl><div class="grid">${metrics}</div></section></main></body></html>`;
}

export function marketingPackageFiles(raw: MarketingDraft, generatedAt = new Date()): ArchiveFile[] {
  const draft = readMarketingDraft(raw);
  if (!draft || marketingIssues(draft).length) throw new Error("Complete the campaign before preparing files.");
  const performance = marketingPerformance(draft);
  if (!performance) throw new Error("Invalid marketing metrics.");
  const calendarCsv = ["Post ID,Local date,Local time,Channel,Status (self-reported),Copy complete,Headline,Main content,Call to action,Tracking link",
    ...draft.posts.map(post => [csvText(post.id), csvText(post.date), csvText(post.time), csvText(marketingChannelNames[post.channel]), csvText(post.status), completeMarketingCopy(post) ? "Yes" : "No", csvText(post.title), csvText(post.caption), csvText(post.action), csvText(marketingTrackingLink(draft, post) || "")].join(","))].join("\r\n") + "\r\n";
  const linksCsv = ["Post ID,Channel,Tracking link", ...draft.posts.map(post => [csvText(post.id), csvText(marketingChannelNames[post.channel]), csvText(marketingTrackingLink(draft, post) || "")].join(","))].join("\r\n") + "\r\n";
  const metricHeader = ["Channel", "Currency", ...marketingMetricFields.map(field => field.label), ...marketingRatioFields.map(field => field.label)].map(label => `"${label.replaceAll('"', '""')}"`).join(",");
  const metricCsv = [metricHeader, ...performance.rows.map(row => [csvText(marketingChannelNames[row.channel]), draft.currency, ...marketingMetricFields.map(field => csvAmount(row.values[field.id], field.money)), ...marketingRatioFields.map(field => csvRatio(row.ratios[field.id], field.kind === "money"))].join(",")),
    ["Declared reporting channels total", draft.currency, ...marketingMetricFields.map(field => csvAmount(performance.totals[field.id], field.money)), ...marketingRatioFields.map(field => csvRatio(performance.ratios[field.id], field.kind === "money"))].join(",")].join("\r\n") + "\r\n";
  const brief = [`CAMPAIGN: ${draft.campaign.name}`, "", ...marketingBriefFields.map(field => `${field.label}:\n${draft.campaign[field.id]}\n`), "Dates and times are local scheduling reminders. Review destination URL, actual campaign authority, content rights and platform rules before publishing."].join("\n");
  const copy = ["WORKING CAMPAIGN CAPTIONS — REVIEW BEFORE POSTING", "", ...draft.posts.map(post => [`${post.id} · ${marketingChannelNames[post.channel]} · ${post.date} ${post.time} local · ${post.status} (manual)`, completeMarketingCopy(post) ? "Complete copy:" : "Incomplete draft — not ready to post:", assembleMarketingPost(draft, post), ""].join("\n"))].join("\n");
  return [
    { name: "campaign-dashboard.html", text: dashboard(draft) },
    { name: "campaign-brief.txt", text: brief },
    { name: "content-calendar.csv", text: calendarCsv },
    { name: "content-calendar.ics", text: marketingCalendar(draft, generatedAt) },
    { name: "captions.txt", text: copy },
    { name: "tracking-links.csv", text: linksCsv },
    { name: "budget-performance.csv", text: metricCsv },
    { name: "measurement-guide.txt", text: ["MEASUREMENT GUIDE", "", "Use comparable metrics for one reporting period across your declared channels. Actual inputs must come from your own records; leave unrecorded values blank. Do not interpret missing values as zero. Record click-attributed conversions and revenue on the same basis; the starter rejects clicks greater than impressions and conversions greater than clicks.", "", "CTR = clicks / impressions × 100; CPC = actual spend / clicks; CPA = actual spend / conversions; CPM = actual spend / impressions × 1,000; conversion rate = conversions / clicks × 100; ROAS = attributed revenue / actual spend; remaining budget = planned budget − actual spend.", "", "Zero denominators and missing inputs produce blank or unavailable ratios. Aggregate totals require each declared reporting row to contain that specific input; sums can double count people, activity or sales across channels. Compare within matching scopes. ROAS is attributed revenue per ad spend, not profit or causal incrementality. Nothing is a forecast or a promise of results.", "", "Use manually reviewed tracking links in content. UTM tags label links but do not measure visits without suitable analytics instrumentation; do not add private details to URLs. Do not collect personal data without appropriate authorization."].join("\n") },
    { name: "project.json", text: `${JSON.stringify(draft, null, 2)}\n` },
    { name: "README.md", text: "# Digital Marketing & Content Launch Kit\n\nOpen campaign-dashboard.html offline. Edit or restore project.json in the Evans Jep kit. Import content-calendar.ics only into a calendar you control; events use floating local times and 30-minute planning blocks, with no alarms, attendees or automatic social scheduling. Set the intended timezone in your calendar application and check dates after import. Reimporting an edited calendar can duplicate entries depending on the application.\n\nCSV files are spreadsheet-ready snapshots. User text fields have an apostrophe prefix to inhibit formula interpretation; remove it only in a trusted text environment if necessary. Blank numbers mean unrecorded/undefined, not zero. Read measurement-guide.txt before interpreting results. Captions are user-written working text; no social, email, analytics or ad account is connected. Review platform content, link handling, policies and rights before sending any material.\n\nKeep the entire campaign package private unless reviewed and approved for distribution. Do not include secrets or private audience records. Free starter for independent preparation; confirm applicable usage and redistribution terms before reselling as a product.\n" },
  ];
}

export function buildMarketingArchive(draft: MarketingDraft, generatedAt = new Date()): Uint8Array<ArrayBuffer> {
  return buildTextArchive(marketingPackageFiles(draft, generatedAt));
}

import { businessCurrencies, type BusinessCurrency, parseBusinessMoney } from "./business-kit.ts";

export const marketingKitVersion = 1;
export const marketingPostLimit = 14;
export const marketingProjectBytes = 256 * 1024;
export const marketingChannels = ["website", "x", "facebook", "instagram", "tiktok", "youtube", "linkedin", "whatsapp", "discord", "reddit", "substack", "email"] as const;
export type MarketingChannel = (typeof marketingChannels)[number];
export const marketingChannelNames: Record<MarketingChannel, string> = {
  website: "Website", x: "X", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", whatsapp: "WhatsApp", discord: "Discord", reddit: "Reddit", substack: "Substack", email: "Email",
};
const medium: Record<MarketingChannel, string> = {
  website: "website", x: "social", facebook: "social", instagram: "social", tiktok: "social", youtube: "video", linkedin: "social", whatsapp: "messaging", discord: "community", reddit: "community", substack: "newsletter", email: "email",
};
export const marketingStatuses = ["draft", "ready", "published"] as const;
export type MarketingStatus = (typeof marketingStatuses)[number];
export const marketingBriefFields = [
  { id: "name", label: "Campaign name", max: 80 },
  { id: "audience", label: "Target audience", max: 500 },
  { id: "offer", label: "Offer or message", max: 500 },
  { id: "goal", label: "Campaign goal", max: 500 },
  { id: "success", label: "Success measure and decision rule", max: 500 },
  { id: "destination", label: "Public HTTPS destination", max: 1000 },
  { id: "slug", label: "Campaign tracking slug", max: 64 },
  { id: "start", label: "Campaign start date", max: 10 },
] as const;
export type MarketingBriefKey = (typeof marketingBriefFields)[number]["id"];
export const marketingCopyFields = [
  { id: "title", label: "Headline or hook", max: 120 },
  { id: "caption", label: "Main content", max: 1500 },
  { id: "action", label: "Call to action", max: 120 },
] as const;
export type MarketingCopyKey = (typeof marketingCopyFields)[number]["id"];
export const marketingMetricFields = [
  { id: "budget", label: "Planned budget", money: true },
  { id: "spend", label: "Actual spend", money: true },
  { id: "impressions", label: "Impressions", money: false },
  { id: "clicks", label: "Tracked clicks", money: false },
  { id: "conversions", label: "Click-attributed conversions", money: false },
  { id: "revenue", label: "Attributed revenue", money: true },
] as const;
export type MarketingMetricKey = (typeof marketingMetricFields)[number]["id"];
export type MarketingPost = Record<MarketingCopyKey, string> & { id: string; channel: MarketingChannel; date: string; time: string; status: MarketingStatus };
export type MarketingMetric = Record<MarketingMetricKey, string> & { channel: MarketingChannel };
export type MarketingDraft = {
  kind: "marketing";
  version: typeof marketingKitVersion;
  currency: BusinessCurrency;
  campaign: Record<MarketingBriefKey, string>;
  posts: MarketingPost[];
  metrics: MarketingMetric[];
};

export function newMarketingPost(id: string, channel: MarketingChannel = "website"): MarketingPost {
  return { id, channel, date: "", time: "", title: "", caption: "", action: "", status: "draft" };
}
export function newMarketingMetric(channel: MarketingChannel): MarketingMetric {
  return { channel, budget: "", spend: "", impressions: "", clicks: "", conversions: "", revenue: "" };
}
export function createMarketingDraft(): MarketingDraft {
  return { kind: "marketing", version: marketingKitVersion, currency: "NGN", campaign: { name: "", audience: "", offer: "", goal: "", success: "", destination: "", slug: "", start: "" }, posts: [newMarketingPost("post-1")], metrics: [newMarketingMetric("website")] };
}
export function nextMarketingPostId(draft: MarketingDraft): string | undefined {
  return Array.from({ length: marketingPostLimit }, (_, i) => `post-${i + 1}`).find(id => !draft.posts.some(post => post.id === id));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function safeText(value: unknown, max: number, multiline = false): value is string {
  return typeof value === "string" && value.length <= max && !/[\uD800-\uDFFF\uFFFE\uFFFF]/u.test(value) &&
    !Array.from(value).some(character => {
      const code = character.charCodeAt(0);
      return code === 127 || (code < 32 && !(multiline && [9, 10, 13].includes(code)));
    });
}

export function readMarketingDraft(raw: unknown): MarketingDraft | undefined {
  if (!isRecord(raw) || raw.kind !== "marketing" || raw.version !== marketingKitVersion || !businessCurrencies.some(currency => currency === raw.currency) ||
      !isRecord(raw.campaign) || !Array.isArray(raw.posts) || raw.posts.length < 1 || raw.posts.length > marketingPostLimit ||
      !Array.isArray(raw.metrics) || raw.metrics.length < 1 || raw.metrics.length > marketingChannels.length) return undefined;
  const draft = createMarketingDraft();
  draft.currency = raw.currency as BusinessCurrency;
  for (const field of marketingBriefFields) {
    const value = raw.campaign[field.id];
    if (!safeText(value, field.max, ["audience", "offer", "goal", "success"].includes(field.id))) return undefined;
    draft.campaign[field.id] = value;
  }
  draft.posts = [];
  for (const value of raw.posts) {
    if (!isRecord(value) || typeof value.id !== "string" || !/^post-(?:[1-9]|1[0-4])$/.test(value.id) || draft.posts.some(post => post.id === value.id) ||
        !marketingChannels.some(channel => channel === value.channel) || !marketingStatuses.some(status => status === value.status) ||
        !safeText(value.date, 10) || !safeText(value.time, 5)) return undefined;
    const post = newMarketingPost(value.id, value.channel as MarketingChannel);
    post.date = value.date; post.time = value.time; post.status = value.status as MarketingStatus;
    for (const field of marketingCopyFields) {
      const text = value[field.id];
      if (!safeText(text, field.max, field.id === "caption")) return undefined;
      post[field.id] = text;
    }
    draft.posts.push(post);
  }
  draft.metrics = [];
  for (const value of raw.metrics) {
    if (!isRecord(value) || !marketingChannels.some(channel => channel === value.channel) || draft.metrics.some(metric => metric.channel === value.channel)) return undefined;
    const metric = newMarketingMetric(value.channel as MarketingChannel);
    for (const field of marketingMetricFields) {
      const text = value[field.id];
      if (!safeText(text, 16)) return undefined;
      metric[field.id] = text;
    }
    draft.metrics.push(metric);
  }
  return draft;
}

export function validMarketingDate(value: string): boolean {
  if (!/^(?:20\d\d|2100)-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function validMarketingTime(value: string): boolean { return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value); }
export function validMarketingSlug(value: string): boolean { return /^[a-z0-9][a-z0-9-]{0,63}$/.test(value); }
export function marketingSlug(value: string): string {
  return value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64).replace(/-+$/g, "");
}
export function validMarketingDestination(value: string): boolean {
  if (value.length > 1000 || !/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !!url.hostname;
  } catch { return false; }
}

export function marketingTrackingLink(draft: MarketingDraft, post: MarketingPost): string | undefined {
  if (!validMarketingDestination(draft.campaign.destination) || !validMarketingSlug(draft.campaign.slug) ||
      !marketingChannels.includes(post.channel) || !/^post-(?:[1-9]|1[0-4])$/.test(post.id)) return undefined;
  const url = new URL(draft.campaign.destination);
  url.searchParams.set("utm_source", post.channel);
  url.searchParams.set("utm_medium", medium[post.channel]);
  url.searchParams.set("utm_campaign", draft.campaign.slug);
  url.searchParams.set("utm_content", post.id);
  return url.href;
}
export function completeMarketingCopy(post: MarketingPost): boolean {
  return marketingCopyFields.every(field => !!post[field.id].trim());
}
export function assembleMarketingPost(draft: MarketingDraft, post: MarketingPost): string {
  const text = [post.title.trim(), post.caption.trim(), post.action.trim()].filter(Boolean).join("\n\n");
  const link = marketingTrackingLink(draft, post);
  return [text, link || ""].filter(Boolean).join("\n\n");
}

export function generateMarketingSchedule(start: string, time: string, count: number, interval: number, channels: readonly MarketingChannel[]): MarketingPost[] | undefined {
  if (!validMarketingDate(start) || !validMarketingTime(time) || !Number.isInteger(count) || count < 1 || count > marketingPostLimit ||
      !Number.isInteger(interval) || interval < 1 || interval > 7 || !channels.length ||
      new Set(channels).size !== channels.length || !channels.every(channel => marketingChannels.includes(channel))) return undefined;
  const startMs = new Date(`${start}T00:00:00Z`).getTime();
  const posts = Array.from({ length: count }, (_, i) => ({
    ...newMarketingPost(`post-${i + 1}`, channels[i % channels.length]),
    date: new Date(startMs + i * interval * 86_400_000).toISOString().slice(0, 10), time,
  }));
  return posts.every(post => validMarketingDate(post.date)) ? posts : undefined;
}

export function parseMarketingCount(value: string): number | undefined {
  return /^\d{1,9}$/.test(value) ? Number(value) : undefined;
}
function metricValue(metric: MarketingMetric, field: (typeof marketingMetricFields)[number]): number | undefined {
  return field.money ? parseBusinessMoney(metric[field.id]) : parseMarketingCount(metric[field.id]);
}
export function marketingMetricIssues(draft: MarketingDraft): string[] {
  const issues: string[] = [];
  for (const row of draft.metrics) {
    const name = marketingChannelNames[row.channel];
    for (const field of marketingMetricFields) {
      if (row[field.id] && metricValue(row, field) === undefined) issues.push(`${name} — ${field.label}: enter a non-negative ${field.money ? "amount (up to two decimal places)" : "whole count"}, or leave blank.`);
    }
    const impressions = parseMarketingCount(row.impressions);
    const clicks = parseMarketingCount(row.clicks);
    const conversions = parseMarketingCount(row.conversions);
    if (impressions !== undefined && clicks !== undefined && clicks > impressions) issues.push(`${name}: tracked clicks cannot exceed the impressions in this comparable dataset.`);
    if (clicks !== undefined && conversions !== undefined && conversions > clicks) issues.push(`${name}: click-attributed conversions cannot exceed tracked clicks in this dataset.`);
  }
  return issues;
}

export function marketingIssues(raw: MarketingDraft): string[] {
  const draft = readMarketingDraft(raw);
  if (!draft) return ["The project contains unsupported or oversized data."];
  const issues: string[] = [];
  for (const field of marketingBriefFields) if (!draft.campaign[field.id].trim()) issues.push(`${field.label}: complete this field.`);
  if (draft.campaign.destination && !validMarketingDestination(draft.campaign.destination)) issues.push("Use an HTTPS destination without login credentials.");
  if (draft.campaign.slug && !validMarketingSlug(draft.campaign.slug)) issues.push("Use lowercase letters, digits and hyphens for the tracking slug.");
  if (draft.campaign.start && !validMarketingDate(draft.campaign.start)) issues.push("Enter a valid campaign start date from 2000 to 2100.");
  for (const [index, post] of draft.posts.entries()) {
    if (!validMarketingDate(post.date) || (validMarketingDate(draft.campaign.start) && post.date < draft.campaign.start)) issues.push(`Post ${index + 1}: choose a valid date on or after the campaign start.`);
    if (!validMarketingTime(post.time)) issues.push(`Post ${index + 1}: choose a valid local time.`);
    if (post.status !== "draft" && !completeMarketingCopy(post)) issues.push(`Post ${index + 1}: complete the headline, main content and call to action before marking ready or published.`);
  }
  if (!draft.posts.some(completeMarketingCopy)) issues.push("Write at least one complete post; other scheduled posts may remain drafts.");
  return [...issues, ...marketingMetricIssues(draft)];
}

type MetricValues = Record<MarketingMetricKey, number | undefined>;
function divide(numerator: number | undefined, denominator: number | undefined, factor = 1): number | undefined {
  return numerator !== undefined && denominator !== undefined && denominator > 0 ? numerator / denominator * factor : undefined;
}
export function marketingRatios(values: MetricValues) {
  return {
    ctr: divide(values.clicks, values.impressions, 100),
    cpc: divide(values.spend, values.clicks),
    cpa: divide(values.spend, values.conversions),
    cpm: divide(values.spend, values.impressions, 1000),
    conversionRate: divide(values.conversions, values.clicks, 100),
    roas: divide(values.revenue, values.spend),
    budgetRemaining: values.budget !== undefined && values.spend !== undefined ? values.budget - values.spend : undefined,
  };
}

export function marketingPerformance(raw: MarketingDraft) {
  const draft = readMarketingDraft(raw);
  if (!draft || marketingMetricIssues(draft).length) return undefined;
  const rows = draft.metrics.map(metric => {
    const values = Object.fromEntries(marketingMetricFields.map(field => [field.id, metricValue(metric, field)])) as MetricValues;
    return { channel: metric.channel, values, ratios: marketingRatios(values) };
  });
  const coverage = Object.fromEntries(marketingMetricFields.map(({ id }) => [id, rows.filter(row => row.values[id] !== undefined).length])) as Record<MarketingMetricKey, number>;
  const totals = Object.fromEntries(marketingMetricFields.map(({ id }) => [id, coverage[id] === rows.length ? rows.reduce((sum, row) => sum + (row.values[id] ?? 0), 0) : undefined])) as MetricValues;
  return { rows, coverage, totals, ratios: marketingRatios(totals) };
}

export function marketingFileName(draft: MarketingDraft): string {
  return marketingSlug(draft.campaign.name).slice(0, 48).replace(/-+$/g, "") || "campaign";
}

"use client";

import Link from "next/link";
import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import { businessCurrencies, formatBusinessMoney, type BusinessCurrency } from "@/lib/business-kit";
import { assembleMarketingPost, completeMarketingCopy, createMarketingDraft, generateMarketingSchedule, marketingBriefFields, type MarketingBriefKey, type MarketingChannel, marketingChannelNames, marketingChannels, marketingCopyFields, type MarketingDraft, marketingFileName, marketingIssues, marketingMetricFields, type MarketingMetricKey, marketingMetricIssues, marketingPerformance, type MarketingPost, marketingPostLimit, marketingProjectBytes, marketingSlug, marketingStatuses, type MarketingStatus, marketingTrackingLink, newMarketingMetric, newMarketingPost, nextMarketingPostId, readMarketingDraft, validMarketingDate } from "@/lib/marketing-kit";
import { buildMarketingArchive, marketingDisplayRatio, marketingRatioFields } from "@/lib/marketing-kit-archive";
import styles from "@/app/products/products.module.css";

type PreparedPackage = { draft: MarketingDraft; url: string; name: string };
function downloadFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function MarketingLaunchBuilder() {
  const [draft, setDraft] = useState<MarketingDraft>(createMarketingDraft);
  const [generatorChannels, setGeneratorChannels] = useState<MarketingChannel[]>(["website"]);
  const [count, setCount] = useState(7);
  const [interval, setInterval] = useState(2);
  const [scheduleTime, setScheduleTime] = useState("09:00");
  const [scheduleMessage, setScheduleMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState<{ id: string; message: string } | null>(null);
  const [newChannel, setNewChannel] = useState<MarketingChannel | "">("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [showIssues, setShowIssues] = useState(false);
  const [busy, setBusy] = useState(false);
  const [prepared, setPrepared] = useState<PreparedPackage | null>(null);
  const active = prepared?.draft === draft ? prepared : null;
  useEffect(() => {
    const url = active?.url;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [active]);

  const issues = useMemo(() => marketingIssues(draft), [draft]);
  const metricIssues = useMemo(() => marketingMetricIssues(draft), [draft]);
  const performance = useMemo(() => marketingPerformance(draft), [draft]);
  const availableChannels = marketingChannels.filter(channel => !draft.metrics.some(row => row.channel === channel));
  const money = (value: number | undefined) => value === undefined ? "Not recorded" : formatBusinessMoney(value, draft.currency);

  function editDraft(updater: (current: MarketingDraft) => MarketingDraft) {
    setDraft(updater);
    setStatus(""); setError(""); setCopyMessage(null);
  }
  function editBrief(key: MarketingBriefKey, value: string) {
    editDraft(current => ({ ...current, campaign: { ...current.campaign, [key]: value } }));
  }
  function editPost(id: string, patch: Partial<Omit<MarketingPost, "id">>) {
    editDraft(current => ({ ...current, posts: current.posts.map(post => post.id === id ? { ...post, ...patch } : post) }));
  }
  function editMetric(channel: MarketingChannel, key: MarketingMetricKey, value: string) {
    editDraft(current => ({ ...current, metrics: current.metrics.map(row => row.channel === channel ? { ...row, [key]: value } : row) }));
  }

  function generateSchedule() {
    setScheduleMessage("");
    const posts = generateMarketingSchedule(draft.campaign.start, scheduleTime, count, interval, generatorChannels);
    if (!posts) { setScheduleMessage("Choose a valid campaign start date, local time and at least one channel."); return; }
    if (draft.posts.some(post => post.date || post.time || post.title || post.caption || post.action) &&
        !window.confirm("Replace the current content schedule and its drafts? Save your existing project first if you want to keep it.")) return;
    editDraft(current => ({ ...current, posts }));
    setScheduleMessage(`${posts.length} editable slots generated. Add your own copy and review the dates.`);
  }

  function addPost() {
    editDraft(current => {
      const id = nextMarketingPostId(current);
      return id ? { ...current, posts: [...current.posts, { ...newMarketingPost(id), date: validMarketingDate(current.campaign.start) ? current.campaign.start : "" }] } : current;
    });
  }

  async function copyPost(post: MarketingPost) {
    try {
      await navigator.clipboard.writeText(assembleMarketingPost(draft, post));
      setCopyMessage({ id: post.id, message: "Working copy copied. Review before posting." });
    } catch { setCopyMessage({ id: post.id, message: "Clipboard unavailable. Select and copy the assembled text manually." }); }
  }

  function addMetric() {
    if (!newChannel || !availableChannels.includes(newChannel)) return;
    editDraft(current => ({ ...current, metrics: [...current.metrics, newMarketingMetric(newChannel)] }));
    setNewChannel("");
  }

  function saveDraft() {
    setStatus(""); setError("");
    const valid = readMarketingDraft(draft);
    if (!valid) { setError("Remove unsupported characters before saving."); return; }
    downloadFile(new Blob([JSON.stringify(valid, null, 2)], { type: "application/json" }), `${marketingFileName(valid)}-marketing-project.json`);
    setStatus("Project prepared for download. Keep your working campaign records private.");
  }

  async function importProject(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus(""); setError("");
    if (file.size > marketingProjectBytes) { setError("Choose a marketing project JSON no larger than 256 KiB."); return; }
    setBusy(true);
    try {
      const restored = readMarketingDraft(JSON.parse(await file.text()));
      if (!restored) throw new Error("Invalid project.");
      setDraft(restored); setPrepared(null); setShowIssues(false); setCopyMessage(null); setNewChannel(""); setScheduleMessage("");
      setStatus("Campaign project reopened. Review your copy, dates and recorded figures.");
    } catch { setError("This project could not be reopened. Your current draft has not changed."); }
    finally { setBusy(false); }
  }

  function preparePackage() {
    setShowIssues(true); setError(""); setStatus("");
    if (issues.length) { setError("Complete the campaign and resolve the issues below, or save your unfinished project."); return; }
    try {
      const zip = buildMarketingArchive(draft);
      const url = URL.createObjectURL(new Blob([zip.buffer], { type: "application/zip" }));
      setPrepared({ draft, url, name: `${marketingFileName(draft)}-marketing-kit.zip` });
      setStatus("Campaign package ready. Select Download marketing kit to save the ZIP.");
    } catch { setError("The kit could not be prepared. Save your project and review the inputs."); }
  }

  function reset() {
    if (!window.confirm("Discard this unsaved campaign? Save a project file first if you need it.")) return;
    setDraft(createMarketingDraft()); setPrepared(null); setError(""); setStatus("New blank campaign opened."); setShowIssues(false); setScheduleMessage(""); setCopyMessage(null); setNewChannel("");
  }

  return (
    <div className={styles.builder}>
      <nav className={styles.steps} aria-label="Marketing kit sections"><a href="#marketing-brief">Campaign</a><a href="#marketing-schedule">Schedule and copy</a><a href="#marketing-performance">Budget and performance</a><a href="#marketing-files">Save and download</a></nav>
      <section className={styles.section} id="marketing-brief" aria-labelledby="marketing-brief-heading">
        <div className={styles.sectionOpening}><h2 id="marketing-brief-heading">Define the campaign.</h2><p>State a real audience, message, objective and decision rule. Enter a reviewed HTTPS landing page for the tracking links. No account is connected and no link is opened automatically.</p></div>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Campaign brief</legend>
          <div className={styles.fieldGrid}>
            {marketingBriefFields.map(field => <div className={styles.field} key={field.id}><label htmlFor={`marketing-${field.id}`}>{field.label}</label>{["audience", "offer", "goal", "success"].includes(field.id) ? <textarea id={`marketing-${field.id}`} maxLength={field.max} rows={3} value={draft.campaign[field.id]} onChange={event => editBrief(field.id, event.target.value)} /> : <input id={`marketing-${field.id}`} type={field.id === "start" ? "date" : field.id === "destination" ? "url" : "text"} min={field.id === "start" ? "2000-01-01" : undefined} max={field.id === "start" ? "2100-12-31" : undefined} maxLength={field.max} value={draft.campaign[field.id]} onChange={event => editBrief(field.id, event.target.value)} />}{field.id === "slug" && <><p className={styles.hint}>Lowercase letters, digits and hyphens. Use a stable campaign identifier.</p><button type="button" className={styles.secondary} disabled={!marketingSlug(draft.campaign.name)} onClick={() => editBrief("slug", marketingSlug(draft.campaign.name))}>Use campaign name as slug</button></>}{field.id === "destination" && <p className={styles.hint}>Do not include private data, tokens or credentials in URLs. Tracking parameters label visits only when your analytics is configured separately.</p>}</div>)}
            <div className={styles.field}><label htmlFor="marketing-currency">Currency</label><select id="marketing-currency" value={draft.currency} onChange={event => editDraft(current => ({ ...current, currency: event.target.value as BusinessCurrency }))}>{businessCurrencies.map(currency => <option key={currency}>{currency}</option>)}</select><p className={styles.hint}>Changing currency does not convert amounts.</p></div>
          </div>
        </fieldset>
      </section>
      <section className={styles.section} id="marketing-schedule" aria-labelledby="marketing-schedule-heading">
        <div className={styles.sectionOpening}><h2 id="marketing-schedule-heading">Plan a useful publishing rhythm.</h2><p>Generate up to {marketingPostLimit} editable date and channel slots, then write your own headline, body and call to action. Times are local calendar reminders, not automatic publication.</p></div>
        <fieldset className={styles.panel} disabled={busy}>
          <legend>Schedule generator</legend>
          <div className={styles.three}>
            <div className={styles.field}><label htmlFor="marketing-slot-count">Number of posts</label><select id="marketing-slot-count" value={count} onChange={event => setCount(Number(event.target.value))}>{[1, 3, 5, 7, 10, 14].map(value => <option key={value} value={value}>{value}</option>)}</select></div>
            <div className={styles.field}><label htmlFor="marketing-interval">Days between posts</label><select id="marketing-interval" value={interval} onChange={event => setInterval(Number(event.target.value))}>{[1, 2, 3, 7].map(value => <option key={value} value={value}>{value}</option>)}</select></div>
            <div className={styles.field}><label htmlFor="marketing-slot-time">Default local time</label><input type="time" id="marketing-slot-time" value={scheduleTime} onChange={event => setScheduleTime(event.target.value)} /></div>
          </div>
          <fieldset className={styles.marketingChannels}><legend>Publishing channels for generated slots</legend>{marketingChannels.map(channel => <label className={styles.checkItem} key={channel}><input type="checkbox" checked={generatorChannels.includes(channel)} onChange={event => setGeneratorChannels(current => event.target.checked ? [...current, channel] : current.filter(value => value !== channel))} /><span>{marketingChannelNames[channel]}</span></label>)}</fieldset>
          <button type="button" className={styles.primary} onClick={generateSchedule}>Generate schedule</button>
          {scheduleMessage && <p role="status" className={styles.status}>{scheduleMessage}</p>}
        </fieldset>
        <div className={styles.resultPanel}>
          <dl className={styles.metrics}><div><dt>Scheduled slots</dt><dd>{draft.posts.length}</dd></div><div><dt>Complete copy</dt><dd>{draft.posts.filter(completeMarketingCopy).length}</dd></div><div><dt>Marked published (manual)</dt><dd>{draft.posts.filter(post => post.status === "published").length}</dd></div></dl><p className={styles.hint}>Changing a status here does not publish anything or verify that a post went live.</p>
        </div>
        {draft.posts.map((post, index) => {
          const link = marketingTrackingLink(draft, post);
          const composed = assembleMarketingPost(draft, post);
          return <fieldset className={styles.panel} disabled={busy} key={post.id}>
            <legend>Post {index + 1} · {marketingChannelNames[post.channel]}</legend>
            <div className={styles.three}>
              <div className={styles.field}><label htmlFor={`marketing-${post.id}-date`}>Post {index + 1} date</label><input id={`marketing-${post.id}-date`} type="date" min="2000-01-01" max="2100-12-31" value={post.date} onChange={event => editPost(post.id, { date: event.target.value })} /></div>
              <div className={styles.field}><label htmlFor={`marketing-${post.id}-time`}>Post {index + 1} local time</label><input id={`marketing-${post.id}-time`} type="time" value={post.time} onChange={event => editPost(post.id, { time: event.target.value })} /></div>
              <div className={styles.field}><label htmlFor={`marketing-${post.id}-channel`}>Post {index + 1} channel</label><select id={`marketing-${post.id}-channel`} value={post.channel} onChange={event => editPost(post.id, { channel: event.target.value as MarketingChannel })}>{marketingChannels.map(channel => <option key={channel} value={channel}>{marketingChannelNames[channel]}</option>)}</select></div>
            </div>
            <div className={styles.fieldGrid}>{marketingCopyFields.map(field => <div className={styles.field} key={field.id}><label htmlFor={`marketing-${post.id}-${field.id}`}>Post {index + 1} {field.label}</label>{field.id === "caption" ? <textarea id={`marketing-${post.id}-${field.id}`} rows={4} maxLength={field.max} value={post[field.id]} onChange={event => editPost(post.id, { [field.id]: event.target.value })} /> : <input id={`marketing-${post.id}-${field.id}`} maxLength={field.max} value={post[field.id]} onChange={event => editPost(post.id, { [field.id]: event.target.value })} />}</div>)}
              <div className={styles.field}><label htmlFor={`marketing-${post.id}-status`}>Post {index + 1} status (manual)</label><select id={`marketing-${post.id}-status`} value={post.status} onChange={event => editPost(post.id, { status: event.target.value as MarketingStatus })}>{marketingStatuses.map(value => <option key={value} value={value}>{value === "draft" ? "Draft" : value === "ready" ? "Ready for review" : "Marked published"}</option>)}</select></div>
            </div>
            <div className={styles.field}><label htmlFor={`marketing-${post.id}-link`}>Post {index + 1} tracking link</label><textarea id={`marketing-${post.id}-link`} rows={2} readOnly value={link || ""} placeholder="Complete the destination and tracking slug first." /></div>
            <div className={styles.field}><label htmlFor={`marketing-${post.id}-assembled`}>Post {index + 1} assembled copy</label><textarea id={`marketing-${post.id}-assembled`} rows={5} readOnly value={composed} /><p className={styles.hint}>{Array.from(composed).length} characters (approximate code point count). Check actual platform requirements and message rights before posting.</p></div>
            <div className={styles.fileButtons}><button type="button" className={styles.secondary} disabled={!completeMarketingCopy(post) || !link} onClick={() => void copyPost(post)}>Copy post {index + 1}</button>{draft.posts.length > 1 && <button type="button" className={styles.secondary} onClick={() => editDraft(current => ({ ...current, posts: current.posts.filter(value => value.id !== post.id) }))}>Remove post {index + 1}</button>}</div>
            {copyMessage?.id === post.id && <p role="status" className={styles.status}>{copyMessage.message}</p>}
          </fieldset>;
        })}
        <button type="button" className={styles.secondary} disabled={busy || draft.posts.length >= marketingPostLimit} onClick={addPost}>Add post ({draft.posts.length}/{marketingPostLimit})</button>
      </section>
      <section className={styles.section} id="marketing-performance" aria-labelledby="marketing-performance-heading">
        <div className={styles.sectionOpening}><h2 id="marketing-performance-heading">Measure what actually happened.</h2><p>Declare the channels you want to report, then enter amounts and counts from your own records for a shared reporting period. Leave unrecorded inputs blank. Use comparable impressions, tracked clicks and click-attributed conversions.</p></div>
        {draft.metrics.map(row => {
          const computed = performance?.rows.find(value => value.channel === row.channel);
          return <fieldset className={styles.panel} disabled={busy} key={row.channel}>
            <legend>{marketingChannelNames[row.channel]} reporting</legend>
            <div className={styles.three}>{marketingMetricFields.map(field => <div className={styles.field} key={field.id}><label htmlFor={`marketing-metric-${row.channel}-${field.id}`}>{marketingChannelNames[row.channel]} {field.label}{field.money ? ` (${draft.currency})` : ""}</label><input id={`marketing-metric-${row.channel}-${field.id}`} inputMode={field.money ? "decimal" : "numeric"} maxLength={16} value={row[field.id]} onChange={event => editMetric(row.channel, field.id, event.target.value)} placeholder="Not recorded" /></div>)}</div>
            {computed && <details className={styles.marketingResults}><summary>{marketingChannelNames[row.channel]} calculated ratios</summary><dl className={styles.scenarioValues}>{marketingRatioFields.map(field => <div key={field.id}><dt>{field.label}</dt><dd>{marketingDisplayRatio(computed.ratios[field.id], field.kind, draft.currency)}</dd></div>)}</dl></details>}
            {draft.metrics.length > 1 && <button type="button" className={styles.secondary} onClick={() => editDraft(current => ({ ...current, metrics: current.metrics.filter(value => value.channel !== row.channel) }))}>Remove {marketingChannelNames[row.channel]} reporting</button>}
          </fieldset>;
        })}
        {availableChannels.length > 0 && <fieldset className={styles.panel} disabled={busy}><legend>Add reporting channel</legend><div className={styles.field}><label htmlFor="marketing-reporting-channel">Additional reporting channel</label><select id="marketing-reporting-channel" value={availableChannels.includes(newChannel as MarketingChannel) ? newChannel : ""} onChange={event => setNewChannel(event.target.value as MarketingChannel | "")}><option value="">Choose channel</option>{availableChannels.map(channel => <option key={channel} value={channel}>{marketingChannelNames[channel]}</option>)}</select></div><button type="button" className={styles.secondary} disabled={!newChannel || !availableChannels.includes(newChannel)} onClick={addMetric}>Add reporting channel</button></fieldset>}
        <section className={styles.resultPanel} aria-labelledby="marketing-results-heading">
          <h3 id="marketing-results-heading">Declared-channel performance</h3>
          {metricIssues.length > 0 ? <ul className={styles.issues}>{metricIssues.map(issue => <li key={issue}>{issue}</li>)}</ul> : performance && <>
            <dl className={styles.metrics}>{marketingMetricFields.map(field => <div key={field.id}><dt>{field.label} · {performance.coverage[field.id]}/{performance.rows.length} reporting</dt><dd>{performance.totals[field.id] === undefined ? "Incomplete" : field.money ? money(performance.totals[field.id]) : performance.totals[field.id]?.toLocaleString("en")}</dd></div>)}</dl>
            <dl className={styles.marketingRatios}>{marketingRatioFields.map(field => <div key={field.id}><dt>{field.label}</dt><dd>{marketingDisplayRatio(performance.ratios[field.id], field.kind, draft.currency)}</dd></div>)}</dl>
          </>}
          <p className={styles.hint}>Totals require each declared reporting channel to supply the relevant input. Ratios with missing or zero denominators are unavailable. Cross-channel attribution can double count people and sales; ROAS is revenue per ad spend, not profit, causal impact or a forecast.</p>
        </section>
      </section>
      <section className={styles.section} id="marketing-files" aria-labelledby="marketing-files-heading">
        <div className={styles.sectionOpening}><h2 id="marketing-files-heading">Take your campaign files with you.</h2><p>Export ten editable and offline files, including a working calendar, assembled captions, tracking links, campaign dashboard and budget/performance CSV. Use the calendar in an application you control; verify its timezone.</p></div>
        <div className={styles.panel}>
          <div className={styles.fileButtons}><button type="button" className={active ? styles.secondary : styles.primary} disabled={busy} onClick={preparePackage}>Prepare marketing kit (ZIP)</button>{active && <a className={styles.primary} href={active.url} download={active.name}>Download marketing kit (ZIP)</a>}<button type="button" className={styles.secondary} disabled={busy} onClick={saveDraft}>Save project JSON</button><button type="button" className={styles.secondary} disabled={busy} onClick={reset}>New blank project</button></div>
          <div className={styles.field}><label htmlFor="marketing-import">Reopen marketing project JSON</label><input id="marketing-import" type="file" accept=".json,application/json" disabled={busy} onChange={event => void importProject(event)} /></div>
          {busy && <p role="status">Reading local project…</p>}
          {error && <p role="alert" className={styles.issues}>{error}</p>}
          {showIssues && issues.length > 0 && <ul className={styles.issues}>{issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}
          {status && <p role="status" className={styles.status}>{status}</p>}
          <p className={styles.hint}>Files are created in this browser. No analytics, ad spending, social publishing or bulk messaging is connected. Review all content and links before using them. Keep the package private and do not enter confidential audience data or credentials.</p>
        </div>
      </section>
      <section className={styles.support} aria-labelledby="marketing-support-heading"><h2 id="marketing-support-heading">Build the rest of the launch.</h2><p>Prepare the business, identity, website and catalogue that your campaign will support.</p><Link className={styles.primary} href="/products">Explore all launch kits</Link><Link className={styles.textLink} href="/services/business">Explore business development support</Link></section>
    </div>
  );
}

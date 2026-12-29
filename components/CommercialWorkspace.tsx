"use client";

import Link from "next/link";
import { useState } from "react";
import { clientReasons, executeCommercial, messageOptions, milestoneReasons, paymentSchedule, projectView, quoteTotal, sampleClients, sampleFounder, sampleProjects, stageLabels, type Actor, type Command, type Package, type ProjectView, type Proposal } from "@/lib/commercial-workspace";
import styles from "@/app/client-workspace/workspace.module.css";

type Tab = "overview" | "proposal" | "delivery" | "messages" | "billing" | "activity";
type Filter = "all" | "enquiry" | "proposal" | "delivery" | "complete";
type Action = Command extends infer C ? C extends Command ? Omit<C, "id" | "expectedVersion"> : never : never;
const tabs: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" }, { id: "proposal", label: "Proposal" }, { id: "delivery", label: "Delivery" }, { id: "messages", label: "Messages" }, { id: "billing", label: "Billing plan" }, { id: "activity", label: "Activity" },
];
const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All projects" }, { id: "enquiry", label: "Enquiries" }, { id: "proposal", label: "Proposals" }, { id: "delivery", label: "Delivery" }, { id: "complete", label: "Completed" },
];
const milestoneLabels = { pending: "Not started", working: "In progress", review: "Awaiting review", revision: "Revision requested", accepted: "Accepted" } as const;
const money = (minor: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(minor / 100);
function matches(p: ProjectView, filter: Filter) {
  return filter === "all" || (filter === "enquiry" && ["submitted", "reviewing"].includes(p.stage))
    || (filter === "proposal" && ["proposal-draft", "proposal-shared", "revision-requested", "scope-confirmed"].includes(p.stage))
    || (filter === "delivery" && p.stage === "active") || (filter === "complete" && p.stage === "completed");
}

export function ProposalDocument({ proposal }: { proposal: Proposal }) {
  return (
    <div className={styles.document}>
      <div className={styles.documentHead}><div><p>Sample scope of work</p><h3>Proposal · Version {proposal.revision}</h3></div><span className={styles.badge}>{proposal.status.replaceAll("-", " ")}</span></div>
      <dl className={styles.items}>
        {proposal.items.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{money(item.minor)}</dd></div>)}
        <div className={styles.total}><dt>Illustrative total</dt><dd>{money(quoteTotal(proposal))}</dd></div>
      </dl>
      <div className={styles.detail}><strong>Indicative timing</strong><p>{proposal.duration}</p></div>
      <div className={styles.detail}><strong>Exclusions &amp; conditions</strong><p>{proposal.exclusions}</p></div>
    </div>
  );
}

export function CommercialWorkspace() {
  const [projects, setProjects] = useState(sampleProjects);
  const [role, setRole] = useState<"client" | "founder">("client");
  const [client, setClient] = useState<string>(sampleClients[0].id);
  const [selected, setSelected] = useState("EJ-SAMPLE-101");
  const [filter, setFilter] = useState<Filter>("all");
  const [tab, setTab] = useState<Tab>("overview");
  const [option, setOption] = useState<Package>("essential");
  const [revisionReason, setRevisionReason] = useState<string>(clientReasons[0]);
  const [milestoneReason, setMilestoneReason] = useState<string>(milestoneReasons[0]);
  const [message, setMessage] = useState<string>(messageOptions.client[0]);
  const [status, setStatus] = useState("");
  const founder = role === "founder";
  const actor: Actor = founder ? sampleFounder : { role: "client", verified: true, id: client };
  const visible = projectView(projects, actor);
  const filtered = visible.filter((p) => matches(p, founder ? filter : "all"));
  const project = filtered.find((p) => p.id === selected) ?? filtered[0];
  const proposal = project?.proposals.at(-1);
  const complete = project?.milestones.filter((m) => m.status === "accepted").length ?? 0;
  const counts = filters.slice(1).map((f) => ({ ...f, count: visible.filter((p) => matches(p, f.id)).length }));

  function changeRole(value: "client" | "founder") {
    setRole(value); setTab(tab === "activity" ? "overview" : tab); setFilter("all"); setSelected(project?.id ?? ""); setStatus("");
    if (value === "client") {
      const owner = sampleClients.find((c) => c.name === project?.organization);
      if (owner) setClient(owner.id);
    }
    setMessage(messageOptions[value][0]);
  }
  function chooseProject(id: string) {
    setSelected(id); setTab("overview"); setStatus("");
  }
  function run(action: Action) {
    if (!project) return;
    const result = executeCommercial(projects, actor, { ...action, id: project.id, expectedVersion: project.version });
    if (!result.ok) { setStatus(result.error); return; }
    setProjects([...result.projects]); setStatus("Sample workspace updated. No external action occurred.");
  }
  function reset() {
    setProjects(sampleProjects()); setRole("client"); setClient(sampleClients[0].id); setSelected("EJ-SAMPLE-101");
    setTab("overview"); setFilter("all"); setOption("essential"); setRevisionReason(clientReasons[0]); setMilestoneReason(milestoneReasons[0]); setMessage(messageOptions.client[0]); setStatus("Walkthrough reset.");
  }
  function download(p: ProjectView, q: Proposal) {
    const document = [
      "EVANS JEP — SYNTHETIC PROPOSAL", "Demonstration only. Not a quotation, agreement, invoice or request for payment.", p.title, p.organization,
      `Version ${q.revision} · ${q.status}`, "", ...q.items.map((i) => `${i.title}: ${money(i.minor)}`),
      `Illustrative total: ${money(quoteTotal(q))}`, q.duration, q.exclusions, "", "No work is authorized by this document.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([document], { type: "text/plain;charset=utf-8" }));
    const anchor = window.document.createElement("a");
    anchor.href = url; anchor.download = `evans-jep-sample-proposal-v${q.revision}.txt`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
    setStatus("Sample proposal prepared for download.");
  }
  return (
    <main className={styles.workspace}>
      <header className={styles.masthead}>
        <Link href="/services" className={styles.back}>Professional services <span aria-hidden="true">↗</span></Link>
        <h1>Project workspace.</h1>
        <p>Bring requirements, proposals, project reviews and delivery into one organized experience.</p>
        <div className={styles.notice}><strong>Interactive review only.</strong> All projects, organizations, amounts and roles are fictional. Role switching is a demonstration, not a secure sign-in. No data is saved, sent, invoiced or paid; refreshing resets the walkthrough.</div>
      </header>
      <section className={styles.rolebar} aria-label="Demonstration controls">
        <fieldset className={styles.switcher}><legend className={styles.srOnly}>Sample role</legend>
          <button type="button" aria-pressed={!founder} onClick={() => changeRole("client")}>Client workspace</button>
          <button type="button" aria-pressed={founder} onClick={() => changeRole("founder")}>Founder dashboard</button>
        </fieldset>
        {!founder && <div className={styles.field}><label htmlFor="sample-client">Sample client</label><select id="sample-client" value={client} onChange={(e) => { setClient(e.target.value); chooseProject(""); }}>{sampleClients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>}
        <button type="button" className={styles.outline} onClick={reset}>Reset walkthrough</button>
      </section>
      {founder && <section aria-label="Sample portfolio" className={styles.portfolio}>
        {counts.map((c) => <button type="button" key={c.id} className={styles.metric} aria-pressed={filter === c.id} onClick={() => { setFilter(c.id); setSelected(""); setTab("overview"); }}><span>{c.label}</span><strong>{c.count}</strong><small>View sample projects</small></button>)}
      </section>}
      <div className={styles.grid}>
        <aside className={styles.queue} aria-labelledby="queue-title">
          <h2 id="queue-title">{founder ? "Project pipeline" : "Your sample project"}</h2>
          {founder && <div className={styles.field}><label htmlFor="project-filter">Filter by stage</label><select id="project-filter" value={filter} onChange={(e) => { setFilter(e.target.value as Filter); setSelected(""); setTab("overview"); }}>{filters.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></div>}
          <ul className={styles.projects}>
            {filtered.map((p) => <li key={p.id}><button type="button" aria-pressed={p.id === project?.id} onClick={() => chooseProject(p.id)}><span>{p.organization}</span><strong>{p.title}</strong><small>{stageLabels[p.stage]}</small></button></li>)}
          </ul>
          {!filtered.length && <p>No sample projects in this stage.</p>}
          {founder && <p className={styles.muted}>The pipeline shows example records only. Select a project to review its next action.</p>}
        </aside>
        <section className={styles.panel} aria-labelledby="project-title">
          {project ? <>
            <div className={styles.projectHead}>
              <div><p className={styles.reference}>{project.id} · {project.organization}</p><h2 id="project-title">{project.title}</h2><p>{project.service}</p></div><span className={styles.badge}>{stageLabels[project.stage]}</span>
            </div>
            <nav className={styles.tabs} aria-label="Project sections">
              {tabs.filter((t) => founder || t.id !== "activity").map((t) => <button type="button" key={t.id} aria-pressed={tab === t.id} onClick={() => { setTab(t.id); setStatus(""); }}>{t.label}</button>)}
            </nav>
            <div className={styles.content}>
              {tab === "overview" && <>
                <h3>Project brief</h3>
                <p>{project.outcome}</p>
                <div className={styles.progress}><label htmlFor="project-progress">Accepted milestones: {complete} of 3</label><progress id="project-progress" max={3} value={complete} /></div>
                <div className={styles.actionBox}>
                  <h3>Next step</h3>
                  {project.stage === "submitted" ? <><p>{founder ? "Review the initial requirements before preparing a proposal." : "Your sample request is awaiting review."}</p>{founder && <button type="button" className={styles.primary} onClick={() => run({ type: "review" })}>Begin review</button>}</>
                    : project.stage === "reviewing" || project.stage === "revision-requested" || project.stage === "proposal-draft" ? <><p>{founder ? "Prepare or revise the illustrative scope and quote." : "The sample proposal is being considered. A draft is not visible to the client."}</p>{founder && <button type="button" className={styles.primary} onClick={() => setTab("proposal")}>Prepare proposal</button>}</>
                    : project.stage === "proposal-shared" ? <><p>{founder ? "Waiting for the sample client to review the proposed scope." : "Review the illustrative proposal. Confirm the scope or request changes."}</p><button type="button" className={styles.primary} onClick={() => setTab("proposal")}>Review proposal</button></>
                    : project.stage === "scope-confirmed" ? <><p>Sample scope confirmed. In a live workflow a separate agreement and readiness check would be required.</p>{founder && <button type="button" className={styles.primary} onClick={() => run({ type: "start-project" })}>Open sample project</button>}</>
                    : project.stage === "active" ? <><p>Review and accept the sample deliverables in sequence.</p><button type="button" className={styles.primary} onClick={() => setTab("delivery")}>Go to milestones</button></>
                    : <p>All sample milestones have been accepted and the example project is complete.</p>}
                </div>
                {founder && project.internalNote && <div className={styles.detail}><strong>Founder-only note (sample)</strong><p>{project.internalNote}</p></div>}
              </>}
              {tab === "proposal" && <>
                <h3>Scope &amp; quotation</h3>
                <p>Illustrative estimates for testing the proposal workflow, not Evans Jep pricing or terms.</p>
                {founder && ["reviewing", "proposal-draft", "revision-requested"].includes(project.stage) && <div className={styles.actionBox}>
                  <div className={styles.field}><label htmlFor="quote-package">Sample scope option</label><select id="quote-package" value={option} onChange={(e) => setOption(e.target.value as Package)}><option value="essential">Essential scope</option><option value="expanded">Expanded scope</option></select></div>
                  <button className={styles.primary} type="button" onClick={() => run({ type: "draft", option })}>{project.stage === "proposal-draft" ? "Update sample draft" : "Create sample proposal"}</button>
                  {project.stage === "proposal-draft" && <button type="button" className={styles.outline} onClick={() => run({ type: "share" })}>Share sample proposal</button>}
                </div>}
                {proposal ? <>
                  <ProposalDocument proposal={proposal} />
                  <button type="button" className={styles.outline} onClick={() => download(project, proposal)}>Download sample proposal</button>
                  {!founder && project.stage === "proposal-shared" && <div className={styles.actionBox}>
                    <h3>Review decision</h3><p>Scope confirmation is a simulated, non-binding acknowledgement only.</p>
                    <button type="button" className={styles.primary} onClick={() => run({ type: "confirm-scope" })}>Confirm sample scope</button>
                    <div className={styles.field}><label htmlFor="proposal-reason">Revision reason</label><select id="proposal-reason" value={revisionReason} onChange={(e) => setRevisionReason(e.target.value)}>{clientReasons.map((r) => <option key={r}>{r}</option>)}</select></div>
                    <button type="button" className={styles.outline} onClick={() => run({ type: "request-revision", reason: revisionReason })}>Request sample revision</button>
                  </div>}
                  {project.proposals.length > 1 && <div className={styles.detail}><strong>Proposal history</strong><ul className={styles.history}>{project.proposals.map((p) => <li key={p.revision}>Version {p.revision} — {p.status.replaceAll("-", " ")} · {money(quoteTotal(p))}</li>)}</ul></div>}
                </> : <div className={styles.empty}>No sample proposal has been shared yet.</div>}
              </>}
              {tab === "delivery" && <>
                <h3>Project milestones</h3>
                {!["active", "completed"].includes(project.stage) ? <div className={styles.empty}>The delivery journey opens after the illustrative scope is confirmed and the founder opens the sample project.</div> : <>
                  <p>Reviewable evidence is required at each stage. Only the sample client can accept a milestone.</p>
                  <ol className={styles.milestones}>{project.milestones.map((m, index) => {
                    const current = project.milestones.find((item) => item.status !== "accepted")?.id === m.id;
                    return <li key={m.id}><div className={styles.milestoneHead}><span className={styles.step}>{index + 1}</span><div><h4>{m.title}</h4><p>{m.evidence}</p></div><span className={styles.badge}>{milestoneLabels[m.status]}</span></div>
                      {current && founder && (m.status === "pending" || m.status === "revision") && <button type="button" className={styles.primary} onClick={() => run({ type: "start-milestone", milestone: m.id })}>Begin sample milestone</button>}
                      {current && founder && m.status === "working" && <button type="button" className={styles.primary} onClick={() => run({ type: "submit-milestone", milestone: m.id })}>Submit sample for review</button>}
                      {current && !founder && m.status === "review" && <div className={styles.actionBox}><p>Review the illustrative evidence summary. No real deliverable is attached.</p><button type="button" className={styles.primary} onClick={() => run({ type: "accept-milestone", milestone: m.id })}>Accept sample milestone</button><div className={styles.field}><label htmlFor="milestone-reason">Revision reason</label><select id="milestone-reason" value={milestoneReason} onChange={(e) => setMilestoneReason(e.target.value)}>{milestoneReasons.map((r) => <option key={r}>{r}</option>)}</select></div><button type="button" className={styles.outline} onClick={() => run({ type: "revise-milestone", milestone: m.id, reason: milestoneReason })}>Request milestone revision</button></div>}
                    </li>;
                  })}</ol>
                  {founder && project.stage === "active" && complete === 3 && <button type="button" className={styles.primary} onClick={() => run({ type: "complete" })}>Complete sample project</button>}
                </>}
              </>}
              {tab === "messages" && <>
                <h3>Project correspondence</h3><p>Sample messages stay within this walkthrough. No email or notification is sent.</p>
                {project.correspondence.length === 0 ? <div className={styles.empty}>No sample correspondence yet.</div> : <ul className={styles.messages} aria-label="Sample messages">{project.correspondence.map((m) => <li key={m.version}><strong>{m.author === "founder" ? "Founder" : "Client"}</strong><p>{m.message}</p></li>)}</ul>}
                {project.stage !== "completed" && <div className={styles.actionBox}><div className={styles.field}><label htmlFor="message-choice">Example message</label><select id="message-choice" value={message} onChange={(e) => setMessage(e.target.value)}>{messageOptions[role].map((m) => <option key={m}>{m}</option>)}</select></div><button type="button" className={styles.primary} onClick={() => run({ type: "message", message })}>Add sample message</button></div>}
              </>}
              {tab === "billing" && <>
                <h3>Illustrative billing plan</h3><p>This is a sample allocation, never an invoice or payment instruction. No provider, checkout or bank details are connected.</p>
                {proposal?.status === "confirmed" ? <div className={styles.document}><dl className={styles.items}>{paymentSchedule(proposal).map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{money(item.minor)}</dd></div>)}<div className={styles.total}><dt>Sample allocation total</dt><dd>{money(quoteTotal(proposal))}</dd></div></dl><p className={styles.muted}>No amounts due or paid. A real invoice would require separate authorized issuance and reconciliation.</p></div> : <div className={styles.empty}>An illustrative billing schedule is available after the sample scope has been confirmed.</div>}
              </>}
              {tab === "activity" && founder && <>
                <h3>Sample activity trail</h3><p>Actions are recorded within the current walkthrough only.</p>
                <ol className={styles.history}>{[...(project.audit ?? [])].reverse().map((event) => <li key={event.version}><strong>{event.title}</strong><span>{event.actor === "founder" ? "Founder" : "Client"} · event {event.version}</span></li>)}</ol>
              </>}
              <p className={styles.status} role="status">{status}</p>
            </div>
          </> : <h2 id="project-title">No sample project available</h2>}
        </section>
      </div>
      <section className={styles.bottom}>
        <h2>Review a quotation before sharing it</h2>
        <p>Follow a separate example from operator triage through founder approval and client onboarding.</p>
        <div><Link className={styles.outline} href="/client-workspace/approvals">Explore proposal approvals</Link></div>
      </section>
      <section className={styles.bottom}><h2>Ready to discuss a real project?</h2><p>Prepare a non-confidential project enquiry using the professional services catalogue. Live client accounts and payment functionality are not open.</p><div><Link className={styles.primary} href="/services">Explore services</Link> <Link className={styles.outline} href="/account">Account availability</Link></div></section>
      <noscript><p>The sample walkthrough requires JavaScript. No data will be transmitted.</p></noscript>
    </main>
  );
}

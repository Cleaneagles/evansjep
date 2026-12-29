"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { approvalView, decide, initialEnquiries, operations, seats,
  type ApprovalView, type Decision, type Seat } from "@/lib/commercial-approvals";
import { ProposalDocument } from "@/components/CommercialWorkspace";
import styles from "@/app/client-workspace/workspace.module.css";

type Snapshot = { seat: Seat; enquiries: ApprovalView };
const date = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC";

export function ApprovalDesk({ mode }: { mode: "walkthrough" | "member" }) {
  const demo = mode === "walkthrough";
  const [records, setRecords] = useState(initialEnquiries);
  const [seat, setSeat] = useState<Seat>("operator");
  const [selected, setSelected] = useState("");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [confirmation, setConfirmation] = useState<Decision | null>(null);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const visible = demo ? approvalView(records, seat, Date.now()) : snapshot?.enquiries ?? [];
  const item = visible.find((entry) => entry.id === selected) ?? visible[0];
  const current = item?.revisions.at(-1);
  const record = demo ? records.find((entry) => entry.id === item?.id) : undefined;
  const next = record && (Object.keys(seats) as Seat[]).find((candidate) =>
    approvalView([record], candidate, Date.now())[0]?.operations.some(op => op !== "revoke"));
  const activeSeat = demo ? seat : snapshot?.seat;

  async function load(decision?: Decision) {
    if (lock.current) return;
    lock.current = true;
    setConfirmation(null);
    setPending(true);
    setNotice("");
    try {
      const response = await fetch("/api/member/commercial", {
        method: decision ? "POST" : "GET", cache: "no-store", redirect: "error",
        ...(decision ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(decision) } : {}),
      });
      if (!response.ok) {
        setSnapshot(null);
        setNotice(response.status === 409 ? "The enquiry changed. Refresh to review the latest version." : "Review unavailable. Check your account and refresh.");
        return;
      }
      const result: Snapshot = await response.json();
      setSnapshot(result);
      setNotice(decision ? "Decision recorded in the acceptance journal." : "Enquiries refreshed.");
    } catch {
      setSnapshot(null);
      setNotice("Unable to verify the current state. Refresh before continuing.");
    } finally {
      setPending(false);
      lock.current = false;
    }
  }

  function act(operation: Decision["operation"]) {
    if (!item) return;
    const decision = { operation, id: item.id, version: item.version };
    if ((operation === "revoke" || operation === "reject") &&
        (confirmation?.id !== item.id || confirmation.version !== item.version || confirmation.operation !== operation)) {
      setConfirmation(decision);
      return;
    }
    setConfirmation(null);
    if (!demo) { void load(decision); return; }
    const result = decide(records, seat, decision, Date.now());
    if (result.ok) {
      setRecords(result.records);
      setNotice("Sample decision recorded.");
    } else {
      setNotice("Review the current status before continuing.");
    }
  }

  return (
    <main className={styles.workspace}>
      <header className={styles.masthead}>
        <Link className={styles.back} href={demo ? "/client-workspace" : "/account"}>{demo ? "Project workspace" : "Member account"}</Link>
        <h1>Proposal approvals</h1>
        <p>{demo ? "Switch between sample roles to review each decision. Reloading resets this example." : "Only your assigned role is available. Decisions are stored in the isolated acceptance journal."}</p>
        <div className={styles.notice}>Fictional enquiries only. No messages, contracts, payments or accounts are created.</div>
      </header>
      <div className={styles.rolebar}>
        {demo ? <>
          <div className={styles.field}>
            <label htmlFor="approval-role">Sample role</label>
            <select id="approval-role" value={seat} onChange={(event) => {
              setConfirmation(null); setSelected(item?.id ?? ""); setSeat(event.target.value as Seat); setNotice("");
            }}>
              {Object.entries(seats).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </div>
          <button type="button" className={styles.outline} onClick={() => {
            setConfirmation(null); setRecords(initialEnquiries()); setSelected(""); setSeat("operator"); setNotice("Example reset.");
          }}>Reset example</button>
        </> : <>
          <strong>{activeSeat ? seats[activeSeat] : "Local acceptance"}</strong>
          <button type="button" className={styles.primary} disabled={pending} onClick={() => void load()}>
            {pending ? "Updating…" : "Refresh enquiries"}
          </button>
        </>}
      </div>
      <p role="status" className={styles.status}>{notice}</p>
      {!item && (demo || snapshot) && <p className={styles.notice}>No enquiries are available for this account.</p>}
      {item && <div className={styles.grid}>
        <section className={styles.queue} aria-label="Enquiry queue">
          <h2>Enquiries</h2>
          <ul className={styles.projects}>
            {visible.map((entry) => <li key={entry.id}>
              <button type="button" aria-pressed={entry.id === item.id} disabled={pending}
                onClick={() => { setConfirmation(null); setSelected(entry.id); setNotice(""); }}>
                <strong>{entry.organization}</strong><span>{entry.status}</span>
              </button>
            </li>)}
          </ul>
        </section>
        <section className={styles.panel} aria-labelledby="enquiry-title">
          <div className={styles.projectHead}>
            <div><p>{item.organization}</p><h2 id="enquiry-title">{item.title}</h2></div>
            <span className={styles.badge}>{item.status}</span>
          </div>
          <div className={styles.content}>
            <p>{item.outcome}</p>
            {item.engagement && <section className={styles.actionBox} aria-label="Client engagement">
              <h3>Client engagement</h3>
              <p>Registered {date(item.engagement.registeredAt)} · Scope v{item.engagement.revision}</p>
              {item.engagement.activatedAt !== undefined && <>
                <p>Activated {date(item.engagement.activatedAt)} · {item.engagement.completed} of {item.engagement.milestones.length} accepted</p>
                <ol className={styles.history} aria-label="Delivery milestones">
                  {item.engagement.milestones.map(step => <li key={step.title}>
                    <strong>{step.title}</strong><span>{step.status}</span>
                  </li>)}
                </ol>
              </>}
            </section>}
            {current && <>
              <ProposalDocument proposal={current.proposal} />
              {current.proposal.status !== "confirmed" && <p>Sample quotation valid until {date(current.expires)}.</p>}
            </>}
            {item.revisions.length > 1 && <details key={item.id}>
              <summary>Previous revisions ({item.revisions.length - 1})</summary>
              {item.revisions.slice(0, -1).map((revision) =>
                <ProposalDocument proposal={revision.proposal} key={revision.proposal.revision} />)}
            </details>}
            <div className={styles.actionBox}>
              <h3>Next decision</h3>
              {item.operations.includes("confirm") && <p>Scope confirmation is non-binding. A separate agreement and founder authorization precede onboarding.</p>}
              {item.operations.includes("agreement") && <p>This step simulates checking a separate agreement for the confirmed revision.</p>}
              {item.operations.includes("onboard") && <p>Review the confirmed quotation and sample agreement in the decision history before authorizing onboarding.</p>}
              {item.operations.includes("register") && <p>Link your assigned sample account to {item.organization} for this scope. An operator checks the assignment before founder activation.</p>}
              {item.operations.includes("verify") && <p>Check the client role in the registration record against the organization and confirmed scope.</p>}
              {item.operations.includes("activate") && <p>Confirm that the assigned client registered and a separate operator verified the organization.</p>}
              {item.operations.includes("acceptWork") && <p>Review the current sample milestone before accepting it. Acceptance advances the engagement.</p>}
              {confirmation ? <>
                <p role="alert">{confirmation.operation === "revoke"
                  ? "The client will lose access to this enquiry on refresh. The decision history will remain available to staff."
                  : "This will close the registration. The client will still see the decision."}</p>
                <button type="button" className={styles.outline} onClick={() => setConfirmation(null)}>Cancel</button>
                <button type="button" className={styles.primary} onClick={() => act(confirmation.operation)}>Confirm decision</button>
              </> : item.operations.map((operation, index) => <button key={operation} type="button"
                className={index === 0 ? styles.primary : styles.outline} disabled={pending}
                onClick={() => act(operation)}>{operations[operation]}</button>)}
              {next && next !== activeSeat && !confirmation && <p>Switch the sample role to {seats[next]} to continue.</p>}
              {!next && !item.operations.length && <p>{["Declined", "Registration declined", "Access revoked", "Engagement complete"].includes(item.status)
                ? "This review is closed." : "No decision is due from you."}</p>}
            </div>
            {item.events && <>
              <h3>Decision history</h3>
              {item.events.length ? <ol className={styles.history} aria-label="Decision history">
                {[...item.events].reverse().map((event) => <li key={event.version}>
                  <strong>{operations[event.operation]}</strong>
                  <span>{seats[event.seat]} · {date(event.at)}{event.revision ? " · v" + event.revision : ""}</span>
                </li>)}
              </ol> : <p>No decisions yet.</p>}
            </>}
          </div>
        </section>
      </div>}
    </main>
  );
}

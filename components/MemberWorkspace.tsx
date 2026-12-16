"use client";
import { SaveDiscussion } from "./AccountLibrary";
import { useCallback, useEffect, useState, type FormEvent } from "react";
type Discussion = {
  id: string;
  threadId: string;
  parentId: string;
  title: string;
  body: string;
  status?: string;
  kind?: string;
};
import { inquiryTransitions } from "../lib/workspace";
type Inquiry = { id: string; pathway: string; title: string; body: string; status: string };
const endpoint = "/api/member/workspace";
function useWorkspace(view: string, category?: string) {
  const [data, setData] = useState<{
    threads?: Discussion[];
    replies?: Discussion[];
    forum?: Discussion[];
    inquiries?: Inquiry[];
  }>({});
  const [message, setMessage] = useState(""),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const response = await fetch(
        endpoint + "?" + new URLSearchParams({ view, ...(category ? { category } : {}) }),
        { cache: "no-store" },
      );
      const result = await response.json();
      if (!response.ok) {
        setReady(false);
        setData({});
        setMessage(result.error ?? "Workspace unavailable.");
        return;
      }
      setData(result);
      setReady(true);
    } catch {
      setReady(false);
      setMessage("Workspace unavailable.");
    }
  }, [view, category]);
  useEffect(() => {
    void load();
  }, [load]);
  async function submit(body: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      const result = await response.json();
      setMessage(response.ok ? "Request recorded." : (result.error ?? "Request denied."));
      if (response.ok) await load();
      return response.ok;
    } catch {
      setMessage("Workspace unavailable.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { data, ready, message, submit, busy };
}
function values(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
export function ForumWorkspace({
  category,
  allowSave = false,
}: {
  category: string;
  allowSave?: boolean;
}) {
  const { data, ready, message, submit, busy } = useWorkspace("forum", category);
  const [query, setQuery] = useState(""),
    [target, setTarget] = useState<{ threadId: string; parentId?: string; report?: boolean } | null>(
      null,
    );
  const threads = (data.threads ?? []).filter((t) =>
    (t.title + " " + t.body).toLowerCase().includes(query.toLowerCase()),
  );
  function replies(threadId: string, parentId: string, depth = 0): React.ReactNode {
    if (depth > 20) return null;
    return (data.replies ?? [])
      .filter((r) => r.threadId === threadId && r.parentId === parentId)
      .map((r) => (
        <div key={r.id} className="workspace-list">
          <p>{r.body}</p>
          <div className="workspace-actions">
            <button type="button" onClick={() => setTarget({ threadId, parentId: r.id })}>
              Reply to response
            </button>
            <button type="button" onClick={() => setTarget({ threadId, parentId: r.id, report: true })}>
              Report response
            </button>
          </div>
          {replies(threadId, r.id, depth + 1)}
        </div>
      ));
  }
  return (
    <section>
      <h2>Discussions</h2>
      <p role="status">{message}</p>
      {ready && (
        <>
          <label>
            Search discussions
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {threads.length ? (
            threads.map((t) => (
              <article key={t.id} id={"thread-" + t.id}>
                <h3>{t.title}</h3>
                {allowSave && <SaveDiscussion id={t.id} />}
                <p>{t.body}</p>
                <div className="workspace-actions">
                  <button type="button" onClick={() => setTarget({ threadId: t.id })}>
                    Reply
                  </button>
                  <button
                    type="button"
                    onClick={() => setTarget({ threadId: t.id, parentId: t.id, report: true })}
                  >
                    Report thread
                  </button>
                </div>
                {replies(t.id, "")}
              </article>
            ))
          ) : (
            <p>No matching published discussions.</p>
          )}
          {target && (
            <form
              className="workspace-form"
              onSubmit={async (e) => {
                const form = e.currentTarget;
                const v = values(e);
                const ok = await submit(
                  target.report
                    ? {
                        action: "report",
                        threadId: target.threadId,
                        targetId: target.parentId,
                        body: v.body,
                      }
                    : {
                        action: "reply",
                        threadId: target.threadId,
                        ...(target.parentId ? { parentId: target.parentId } : {}),
                        body: v.body,
                      },
                );
                if (ok) {
                  form.reset();
                  setTarget(null);
                }
              }}
            >
              <h3>{target.report ? "Report content" : "Reply to discussion"}</h3>
              <label>
                Message
                <textarea name="body" required minLength={10} maxLength={2400} />
              </label>
              <button type="submit" disabled={busy}>
                Submit for review
              </button>
              <button type="button" onClick={() => setTarget(null)}>
                Cancel
              </button>
            </form>
          )}
          <form
            className="workspace-form"
            onSubmit={async (e) => {
              const form = e.currentTarget;
              const v = values(e);
              if (await submit({ action: "thread", topic: category, title: v.title, body: v.body }))
                form.reset();
            }}
          >
            <h3>Start a discussion</h3>
            <label>
              Title
              <input name="title" minLength={5} maxLength={160} required />
            </label>
            <label>
              Message
              <textarea name="body" minLength={10} maxLength={2400} required />
            </label>
            <button type="submit" disabled={busy}>
              Submit for moderation
            </button>
          </form>
        </>
      )}
    </section>
  );
}
export function InquiryWorkspace({ pathway }: { pathway: string }) {
  const { data, ready, message, submit, busy } = useWorkspace("inquiries");
  return (
    <section>
      <h2>Member inquiry</h2>
      <p role="status">{message}</p>
      {ready && (
        <>
          <form
            className="workspace-form"
            onSubmit={async (e) => {
              const form = e.currentTarget,
                v = values(e);
              if (
                await submit({
                  action: "inquiry",
                  pathway,
                  title: v.title,
                  body: v.body,
                  consent: v.consent === "on",
                })
              )
                form.reset();
            }}
          >
            <label>
              Subject
              <input required name="title" minLength={5} maxLength={160} />
            </label>
            <label>
              Non-confidential summary
              <textarea name="body" required minLength={10} maxLength={2400} />
            </label>
            <label>
              <input type="checkbox" name="consent" required /> I understand submission does not create a
              partnership or confidentiality agreement.
            </label>
            <button type="submit" disabled={busy}>
              Submit for human review
            </button>
          </form>
          <h3>My inquiries</h3>
          <ul>
            {(data.inquiries ?? [])
              .filter((i) => i.pathway === pathway)
              .map((i) => (
                <li key={i.id}>
                  <strong>{i.title}</strong> · {i.status}
                  <p>{i.body}</p>
                  <Conversation inquiryId={i.id} status={i.status} />
                </li>
              ))}
          </ul>
        </>
      )}
    </section>
  );
}
export function ReviewWorkspace() {
  const { data, ready, message, submit, busy } = useWorkspace("review");
  return (
    <section>
      <h2>Review queue</h2>
      <p role="status">{message}</p>
      {ready && (
        <>
          <h3>Forum moderation</h3>
          <ul className="workspace-list">
            {(data.forum ?? []).map((r) => (
              <li key={r.id}>
                <strong>
                  {r.title || r.kind} — {r.status}
                </strong>
                <p>{r.body}</p>
                <div className="workspace-actions">
                  {(r.kind === "report"
                    ? ["resolved"]
                    : r.status === "pending"
                      ? ["published", "rejected"]
                      : r.status === "published"
                        ? ["hidden"]
                        : ["published"]
                  ).map((decision) => (
                    <button
                      key={decision}
                      type="button"
                      disabled={busy}
                      onClick={() => void submit({ action: "moderate", id: r.id, decision })}
                    >
                      {decision}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <h3>Collaboration inquiries</h3>
          <ul className="workspace-list">
            {(data.inquiries ?? []).map((r) => (
              <li key={r.id}>
                <strong>
                  {r.title} — {r.status}
                </strong>
                <p>{r.body}</p>
                {(inquiryTransitions[r.status as keyof typeof inquiryTransitions] ?? []).map(
                  (decision) => (
                    <button
                      key={decision}
                      type="button"
                      disabled={busy}
                      onClick={() => void submit({ action: "inquiry-review", id: r.id, decision })}
                    >
                      {decision.replaceAll("-", " ")}
                    </button>
                  ),
                )}
                <Conversation inquiryId={r.id} status={r.status} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function Conversation({ inquiryId, status }: { inquiryId: string; status: string }) {
  const [messages, setMessages] = useState<
    { id: string; direction: string; body: string; at: string }[] | null
  >(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true);
    try {
      const response = await fetch(endpoint + "?view=conversation&id=" + encodeURIComponent(inquiryId), {
        cache: "no-store",
      });
      if (!response.ok) throw Error();
      setMessages((await response.json()).messages);
      setMessage("");
    } catch {
      setMessages(null);
      setMessage("Correspondence unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button type="button" disabled={busy} onClick={load}>
        View private correspondence
      </button>
      {messages && (
        <>
          <ul className="workspace-list">
            {messages.map((m) => (
              <li key={m.id}>
                <strong>
                  {m.direction} · {m.at.slice(0, 10)}
                </strong>
                <p>{m.body}</p>
              </li>
            ))}
          </ul>
          {messages.length === 0 && <p>No correspondence yet.</p>}
          {["reviewing", "discussion-requested", "accepted"].includes(status) && (
            <form
              className="workspace-form"
              onSubmit={async (e) => {
                const form = e.currentTarget;
                const v = values(e);
                setBusy(true);
                try {
                  const r = await fetch(endpoint, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "correspond", id: inquiryId, body: v.body }),
                  });
                  if (r.ok) {
                    form.reset();
                    await load();
                    setMessage("Private message recorded.");
                  } else setMessage((await r.json()).error ?? "Request denied.");
                } catch {
                  setMessage("Correspondence unavailable.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label>
                Non-confidential message
                <textarea name="body" required minLength={10} maxLength={2400} />
              </label>
              <button disabled={busy} type="submit">
                Record private response
              </button>
            </form>
          )}
        </>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
type ParticipationRecord = Discussion & { topic: string; status: string; kind: string };
export function ParticipationHistory() {
  const [records, setRecords] = useState<ParticipationRecord[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true);
    try {
      const r = await fetch(endpoint + "?view=participation", { cache: "no-store" });
      if (!r.ok) throw Error();
      setRecords((await r.json()).records);
      setMessage("");
    } catch {
      setRecords(null);
      setMessage("Participation history unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>My discussion participation</h2>
      <button type="button" disabled={busy} onClick={load}>
        Load participation history
      </button>
      {records && (
        <ul className="workspace-list">
          {records.map((r) => (
            <li key={r.id}>
              <strong>
                {r.title || r.kind} · {r.status}
              </strong>
              <p>{r.body}</p>
              {["pending", "published", "rejected", "hidden"].includes(r.status) && (
                <form
                  className="workspace-form"
                  onSubmit={async (e) => {
                    const data = values(e);
                    setBusy(true);
                    const appeal = r.status === "hidden" || data.appeal === "yes";
                    try {
                      const result = await fetch(endpoint, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: appeal ? "appeal" : "edit-discussion",
                          id: r.id,
                          body: data.body,
                          ...(!appeal && r.kind === "thread" ? { title: data.title } : {}),
                        }),
                      });
                      if (result.ok) {
                        await load();
                        setMessage(
                          appeal ? "Appeal recorded." : "Edited content returned to moderation.",
                        );
                      } else setMessage((await result.json()).error ?? "Request denied.");
                    } catch {
                      setMessage("Request unavailable.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {r.status !== "hidden" && r.kind === "thread" && (
                    <label>
                      Thread title
                      <input
                        name="title"
                        defaultValue={r.title}
                        required
                        minLength={5}
                        maxLength={160}
                      />
                    </label>
                  )}
                  <label>
                    {r.status === "hidden"
                      ? "Appeal explanation"
                      : "Revised message or appeal explanation"}
                    <textarea
                      name="body"
                      required
                      minLength={10}
                      maxLength={2400}
                      defaultValue={r.status === "hidden" ? "" : r.body}
                    />
                  </label>
                  {r.status === "rejected" && (
                    <label>
                      <input type="checkbox" name="appeal" value="yes" /> Submit an appeal instead of
                      editing
                    </label>
                  )}
                  <button type="submit" disabled={busy}>
                    {r.status === "hidden" ? "Submit appeal" : "Submit for independent review"}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      {records?.length === 0 && <p>No participation records.</p>}
      <p role="status">{message}</p>
    </section>
  );
}
export function AuditReview() {
  const [events, setEvents] = useState<
    | {
        id: string;
        actor: string;
        operation: string;
        resourceId: string;
        resourceKind: string;
        at: string;
        outcome: string;
      }[]
    | null
  >(null);
  const [message, setMessage] = useState("");
  async function load() {
    try {
      const r = await fetch(endpoint + "?view=audit", { cache: "no-store" });
      if (!r.ok) throw Error();
      setEvents((await r.json()).events);
      setMessage("");
    } catch {
      setEvents(null);
      setMessage("Audit access unavailable.");
    }
  }
  return (
    <section>
      <h2>Administrative decisions</h2>
      <p>Most recent workspace decision records. Private message content is not included.</p>
      <button type="button" onClick={load}>
        Load decision history
      </button>
      {events && (
        <ul className="workspace-list">
          {events.map((e) => (
            <li key={e.id}>
              <strong>
                {e.operation} · {e.outcome}
              </strong>
              <p>
                {e.resourceKind} {e.resourceId} · actor {e.actor} · {e.at}
              </p>
            </li>
          ))}
        </ul>
      )}
      {events?.length === 0 && <p>No decision records.</p>}
      <p role="status">{message}</p>
    </section>
  );
}

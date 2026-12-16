"use client";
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
export function ForumWorkspace({ category }: { category: string }) {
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
              <article key={t.id}>
                <h3>{t.title}</h3>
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
                      : ["hidden"]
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
                {r.status !== "closed" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void submit({
                        action: "inquiry-review",
                        id: r.id,
                        decision: r.status === "submitted" ? "reviewing" : "closed",
                      })
                    }
                  >
                    {r.status === "submitted" ? "Begin review" : "Close inquiry"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

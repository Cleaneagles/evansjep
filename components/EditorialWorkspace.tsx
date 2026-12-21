"use client";
import { useEffect, useState } from "react";
import { EditorialMarkdown } from "./EditorialMarkdown";
import { contentKinds, type EditorialDocument, type EditorialRevision } from "../lib/editorial-workflow";

const blank: EditorialDocument = {
  kind: "essay",
  title: "",
  summary: "",
  author: "",
  attribution: "editorial",
  body: "",
  references: [],
  related: [],
  topics: [],
  scripture: [],
  classification: "instructional",
};
const endpoint = "/api/member/editorial";
function lines(v: string) {
  return v
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
}
function Preview({ doc }: { doc: EditorialDocument }) {
  return (
    <article className="workspace-preview">
      <h3>{doc.title || "Untitled"}</h3>
      <p>
        {doc.author} · {doc.classification}
      </p>
      <p>{doc.summary}</p>
      <EditorialMarkdown body={doc.body} />
      {doc.references.length > 0 && (
        <ul>
          {doc.references.map((r) => (
            <li key={r.title + "|" + r.url}>
              {r.title} — {r.url}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
export function EditorialWorkspace({ admin }: { admin: boolean }) {
  const [records, setRecords] = useState<EditorialRevision[]>([]);
  const [selected, setSelected] = useState<EditorialRevision | null>(null);
  const [history, setHistory] = useState<EditorialRevision[]>([]);
  const [doc, setDoc] = useState<EditorialDocument>(blank);
  const [slug, setSlug] = useState("");
  const [refs, setRefs] = useState("");
  const [topics, setTopics] = useState("");
  const [scripture, setScripture] = useState("");
  const [related, setRelated] = useState("");
  const [evidence, setEvidence] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [publishAt, setPublishAt] = useState("");
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("");
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(endpoint, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => {
        if (alive) setRecords(d.records);
      })
      .catch(() => {
        if (alive) setMessage("Editorial service unavailable.");
      })
      .finally(() => {
        if (alive) setBusy(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  function select(r: EditorialRevision | null) {
    setSelected(r);
    setDirty(false);
    setSlug(r?.slug ?? "");
    setDoc(r?.document ?? blank);
    setRefs(r?.document.references.map((x) => x.title + " | " + x.url).join("\n") ?? "");
    setTopics(r?.document.topics.join("\n") ?? "");
    setScripture(r?.document.scripture.join("\n") ?? "");
    setRelated(r?.document.related.join("\n") ?? "");
    setHistory([]);
    setEvidence("");
    setReviewed(false);
    setPublishAt("");
  }
  const document: EditorialDocument = {
    ...doc,
    references: lines(refs).map((x) => {
      const n = x.indexOf("|");
      return { title: n < 0 ? x : x.slice(0, n).trim(), url: n < 0 ? "" : x.slice(n + 1).trim() };
    }),
    topics: lines(topics),
    scripture: lines(scripture),
    related: lines(related),
  };
  async function action(command: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
      });
      const data = await r.json();
      if (!r.ok) {
        setMessage(data.error ?? "Request denied.");
        return;
      }
      const record = data.record as EditorialRevision;
      setRecords((old) => [record, ...old.filter((x) => x.slug !== record.slug)]);
      select(record);
      setMessage("Revision " + record.revision + " saved — " + record.status + ".");
    } catch {
      setMessage("Unable to reach editorial service.");
    } finally {
      setBusy(false);
    }
  }
  function transition(actionName: string, extra: Record<string, unknown> = {}) {
    if (selected)
      void action({ action: actionName, slug: selected.slug, revision: selected.revision, ...extra });
  }
  async function loadHistory() {
    if (!selected) return;
    setBusy(true);
    try {
      const r = await fetch(endpoint + "?slug=" + encodeURIComponent(selected.slug), {
        cache: "no-store",
      });
      if (!r.ok) throw Error();
      setHistory((await r.json()).history);
    } catch {
      setMessage("Revision history unavailable.");
    } finally {
      setBusy(false);
    }
  }
  const editable = !selected || selected.status === "draft";
  return (
    <section aria-labelledby="editorial-workspace">
      <h2 id="editorial-workspace">Editorial operations</h2>
      <p>
        Create private records, preview Markdown, submit for independent review and publish only after
        approval. No media file is uploaded by this editor. Use fenced ej-equation blocks for simple
        equations and ej-flow blocks for ordered architecture steps (one per line). Unsupported syntax
        remains escaped code.
      </p>
      <label>
        Find editorial records
        <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} />
      </label>
      <button type="button" disabled={busy} onClick={() => select(null)}>
        New draft
      </button>
      {busy && <p role="status">Working…</p>}
      {records.filter((r) =>
        (r.document.title + " " + r.slug + " " + r.status).toLowerCase().includes(filter.toLowerCase()),
      ).length ? (
        <ul className="workspace-list">
          {records
            .filter((r) =>
              (r.document.title + " " + r.slug + " " + r.status)
                .toLowerCase()
                .includes(filter.toLowerCase()),
            )
            .map((r) => (
              <li key={r.slug}>
                <button type="button" disabled={busy} onClick={() => select(r)}>
                  {r.document.title} — {r.status}
                </button>
              </li>
            ))}
        </ul>
      ) : (
        <p>No editorial records in this view.</p>
      )}
      <form
        className="workspace-form"
        onChange={() => setDirty(true)}
        onSubmit={(e) => {
          e.preventDefault();
          void action(
            selected
              ? { action: "edit", slug, revision: selected.revision, document }
              : { action: "create", slug, document },
          );
        }}
      >
        <h3>{selected ? "Revision " + selected.revision + " · " + selected.status : "New draft"}</h3>
        <fieldset disabled={!editable || busy} className="workspace-fields">
          <legend>Content and metadata</legend>
          <label>
            Slug
            <input
              required
              maxLength={80}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              disabled={Boolean(selected)}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </label>
          <label>
            Content type
            <select
              value={doc.kind}
              onChange={(e) => setDoc({ ...doc, kind: e.target.value as EditorialDocument["kind"] })}
            >
              {contentKinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input
              required
              maxLength={160}
              value={doc.title}
              onChange={(e) => setDoc({ ...doc, title: e.target.value })}
            />
          </label>
          <label>
            Summary
            <textarea
              required
              maxLength={400}
              value={doc.summary}
              onChange={(e) => setDoc({ ...doc, summary: e.target.value })}
            />
          </label>
          <label>
            Author
            <input
              required
              maxLength={100}
              value={doc.author}
              onChange={(e) => setDoc({ ...doc, author: e.target.value })}
            />
          </label>
          <label>
            Attribution
            <select
              value={doc.attribution}
              onChange={(e) =>
                setDoc({ ...doc, attribution: e.target.value as EditorialDocument["attribution"] })
              }
            >
              <option>editorial</option>
              <option>founder</option>
              <option>external</option>
            </select>
          </label>
          <label>
            Classification
            <select
              value={doc.classification}
              onChange={(e) =>
                setDoc({ ...doc, classification: e.target.value as EditorialDocument["classification"] })
              }
            >
              {[
                "instructional",
                "research",
                "scripture",
                "interpretation",
                "application",
                "reflection",
              ].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Markdown body
            <textarea
              required
              rows={12}
              maxLength={18000}
              value={doc.body}
              onChange={(e) => setDoc({ ...doc, body: e.target.value })}
            />
          </label>
          <label>
            Reference lines (title | HTTPS URL)
            <textarea value={refs} onChange={(e) => setRefs(e.target.value)} />
          </label>
          <label>
            Topics (one per line)
            <textarea value={topics} onChange={(e) => setTopics(e.target.value)} />
          </label>
          <label>
            Scripture references (one per line)
            <textarea value={scripture} onChange={(e) => setScripture(e.target.value)} />
          </label>
          <label>
            Related content slugs (one per line)
            <textarea value={related} onChange={(e) => setRelated(e.target.value)} />
          </label>
          <button type="submit">{selected ? "Save new draft revision" : "Create draft"}</button>
        </fieldset>
      </form>
      <button type="button" aria-expanded={preview} onClick={() => setPreview(!preview)}>
        {preview ? "Close preview" : "Preview Markdown"}
      </button>
      {preview && <Preview doc={document} />}
      {selected && (
        <div className="workspace-form">
          {selected.status === "draft" && (
            <>
              {dirty && <p role="status">Save your draft changes before submitting for review.</p>}
              <button type="button" disabled={busy || dirty} onClick={() => transition("submit")}>
                Submit saved revision for review
              </button>
            </>
          )}
          {admin && selected.status === "review" && (
            <>
              <label>
                Approval evidence reference (not private content)
                <input maxLength={180} value={evidence} onChange={(e) => setEvidence(e.target.value)} />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={(e) => setReviewed(e.target.checked)}
                />{" "}
                I independently reviewed authorship, founder consent if applicable, rights, accuracy,
                Scripture context and disclosure.
              </label>
              <button
                type="button"
                disabled={busy || !reviewed || !evidence.trim()}
                onClick={() => transition("approve", { reviewed: true, evidence })}
              >
                Approve revision
              </button>
              <button type="button" disabled={busy} onClick={() => transition("return")}>
                Return to draft
              </button>
            </>
          )}
          {admin && selected.status === "approved" && (
            <>
              <label>
                Optional scheduled publication (local time)
                <input
                  type="datetime-local"
                  value={publishAt}
                  onChange={(e) => setPublishAt(e.target.value)}
                />
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  transition(
                    "publish",
                    publishAt ? { publishAt: new Date(publishAt).toISOString() } : {},
                  )
                }
              >
                Publish approved revision
              </button>
            </>
          )}
          {admin && ["published", "approved"].includes(selected.status) && (
            <button type="button" disabled={busy} onClick={() => transition("archive")}>
              Archive and withdraw
            </button>
          )}
          {["published", "approved", "archived"].includes(selected.status) && (
            <button type="button" disabled={busy} onClick={() => transition("revise")}>
              Withdraw and create draft revision
            </button>
          )}
          <button type="button" disabled={busy} onClick={loadHistory}>
            Load revision and decision history
          </button>
          {history.length > 0 && (
            <ul className="workspace-list">
              {history.map((r) => (
                <li key={r.revision}>
                  <strong>
                    Revision {r.revision}: {r.operation}
                  </strong>
                  <p>
                    {r.status} · {r.at} · actor {r.actor}
                  </p>
                  {r.approvalRef && <p>Approval reference: {r.approvalRef}</p>}
                  <details>
                    <summary>View revision content</summary>
                    <Preview doc={r.document} />
                  </details>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p role="status">{message}</p>
    </section>
  );
}

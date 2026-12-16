"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LOCAL_LIBRARY_KEY, parseLibrary } from "../lib/local-library";
import type { LibrarySnapshot } from "../lib/member-library";
type Snapshot = LibrarySnapshot & { unavailableCount: number };
const endpoint = "/api/member/collection";
export function AccountLibrary() {
  const [library, setLibrary] = useState<Snapshot | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [filter, setFilter] = useState("all");
  const load = useCallback(async () => {
    setBusy(true);
    try {
      const r = await fetch(endpoint, { cache: "no-store" });
      const data = await r.json();
      if (!r.ok) {
        setLibrary(null);
        setMessage(data.error ?? "Account library unavailable.");
      } else {
        setLibrary(data);
        setMessage("");
      }
    } catch {
      setLibrary(null);
      setMessage("Account library unavailable.");
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function mutate(action: Record<string, unknown>) {
    if (!library) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...action, expected: library.version }),
      });
      const data = await r.json();
      if (!r.ok) {
        if ([401, 403, 503].includes(r.status)) setLibrary(null);
        setMessage(data.error ?? "Request denied.");
      } else {
        setLibrary(data);
        setMessage("Account library updated.");
        setConfirmation("");
      }
    } catch {
      setMessage("Unable to reach account library.");
    } finally {
      setBusy(false);
    }
  }
  function migrate() {
    if (!consent) return;
    try {
      const items = parseLibrary(localStorage.getItem(LOCAL_LIBRARY_KEY)).map(({ id, progress }) => ({
        id,
        progress,
      }));
      void mutate({ action: "import", consent: true, items });
      setConsent(false);
    } catch {
      setMessage("Local library unavailable.");
    }
  }
  function exportData() {
    if (!library) return;
    const href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            {
              version: 1,
              scope: "Account library only",
              resources: library.items,
              preferences: library.preferences,
              closureRequestedAt: library.closureRequestedAt,
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = "evans-jep-account-library.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 500);
    setMessage("Account library export prepared.");
  }
  return (
    <section aria-labelledby="private-library">
      <h2 id="private-library">Account-owned library</h2>
      <p>
        Private bookmarks and learning progress belong to your verified account. Local and account-owned
        collections are separate. Spiritual reflections are never imported.
      </p>
      <p role="status">{busy ? "Working…" : message}</p>
      <button type="button" onClick={load} disabled={busy}>
        Refresh account library
      </button>
      {library && (
        <>
          <label>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I
            consent to copying saved public resource identifiers and learning progress from this browser
            to my account. Local copies remain on the device.
          </label>
          <button type="button" disabled={busy || !consent} onClick={migrate}>
            Import consenting local bookmarks
          </button>
          <label>
            Account resource type
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All</option>
              {["publication", "engineering", "scripture", "discussion"].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <p>
            {library.items.filter((i) => i.kind === "engineering" && i.progress === 100).length}{" "}
            completed lessons
          </p>
          {library.unavailableCount > 0 && (
            <p>
              {library.unavailableCount} saved resources are currently unavailable; they are not shown or
              exported.
            </p>
          )}
          {library.items.filter((i) => filter === "all" || i.kind === filter).length > 0 ? (
            <ul className="workspace-list">
              {library.items
                .filter((i) => filter === "all" || i.kind === filter)
                .map((i) => (
                  <li key={i.id}>
                    <Link href={i.href}>{i.title}</Link>
                    <p>
                      Saved {i.savedAt.slice(0, 10)} · last updated {i.updatedAt.slice(0, 10)} ·{" "}
                      {i.progress}%
                    </p>
                    <label>
                      Set progress
                      <select
                        disabled={busy}
                        value={i.progress}
                        onChange={(e) =>
                          void mutate({ action: "progress", id: i.id, progress: Number(e.target.value) })
                        }
                      >
                        {Array.from(new Set([i.progress, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]))
                          .sort((a, b) => a - b)
                          .map((n) => (
                            <option key={n} value={n}>
                              {n}%
                            </option>
                          ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void mutate({ action: "remove", id: i.id })}
                    >
                      Remove account bookmark
                    </button>
                  </li>
                ))}
            </ul>
          ) : (
            <p>No matching account records.</p>
          )}
          <h3>Reading preferences</h3>
          <label>
            Preferred text size
            <select
              disabled={busy}
              value={library.preferences.textSize}
              onChange={(e) =>
                void mutate({
                  action: "preferences",
                  preferences: { ...library.preferences, textSize: e.target.value },
                })
              }
            >
              <option value="standard">Standard</option>
              <option value="large">Large</option>
            </select>
          </label>
          <label>
            Preferred reading mode
            <select
              disabled={busy}
              value={library.preferences.readingMode}
              onChange={(e) =>
                void mutate({
                  action: "preferences",
                  preferences: { ...library.preferences, readingMode: e.target.value },
                })
              }
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <p>
            Preferences are stored for future reader use; they do not change the site's global theme.
          </p>
          <button type="button" disabled={busy} onClick={exportData}>
            Export account library
          </button>
          <h3>Data lifecycle</h3>
          <p>
            Erasing the library removes this account's collection record, not the account, purchases,
            inquiries, discussions, or local browser copies. Account closure is a request for operator
            review, not immediate account deletion.
          </p>
          {library.closureRequestedAt ? (
            <>
              <p>
                Closure requested {library.closureRequestedAt.slice(0, 10)}. Pending operator review.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void mutate({ action: "cancel-closure" })}
              >
                Cancel closure request
              </button>
            </>
          ) : (
            <>
              <label>
                Type ERASE LIBRARY or REQUEST ACCOUNT CLOSURE to confirm
                <input
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  autoComplete="off"
                />
              </label>
              <button
                type="button"
                disabled={busy || confirmation !== "ERASE LIBRARY"}
                onClick={() => void mutate({ action: "erase", confirm: confirmation })}
              >
                Erase account library
              </button>
              <button
                type="button"
                disabled={busy || confirmation !== "REQUEST ACCOUNT CLOSURE"}
                onClick={() => void mutate({ action: "closure", confirm: confirmation })}
              >
                Request account closure
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
export function SaveDiscussion({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(endpoint, { cache: "no-store" });
      if (!r.ok) throw Error();
      const current = await r.json();
      const result = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          id: "discussion:" + id,
          progress: 0,
          expected: current.version,
        }),
      });
      setMessage(
        result.ok
          ? "Discussion saved to your account."
          : "Unable to save discussion. Refresh and retry.",
      );
    } catch {
      setMessage("Account library unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button type="button" disabled={busy} onClick={save}>
        Save discussion to account
      </button>
      {message && <p role="status">{message}</p>}
    </>
  );
}

export function ClosureReview() {
  const [records, setRecords] = useState<{ owner: string; requestedAt: string }[] | null>(null);
  const [message, setMessage] = useState("");
  async function load() {
    try {
      const r = await fetch(endpoint + "?view=closures", { cache: "no-store" });
      if (!r.ok) throw Error();
      setRecords((await r.json()).requests);
      setMessage("");
    } catch {
      setRecords(null);
      setMessage("Closure review unavailable.");
    }
  }
  return (
    <section>
      <h2>Account closure requests</h2>
      <p>
        Operator review only. This list contains member identifiers and request times, not library
        records. Full account deletion is not enabled.
      </p>
      <button type="button" onClick={load}>
        Load closure requests
      </button>
      {records && (
        <ul className="workspace-list">
          {records.map((r) => (
            <li key={r.owner}>
              {r.owner} · {r.requestedAt}
            </li>
          ))}
        </ul>
      )}
      {records?.length === 0 && <p>No pending requests.</p>}
      <p role="status">{message}</p>
    </section>
  );
}

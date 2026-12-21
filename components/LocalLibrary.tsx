"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  LOCAL_LIBRARY_KEY,
  LOCAL_LIBRARY_LIMIT,
  parseLibrary,
  type SavedResource,
  toggleResource,
  updateProgress,
} from "../lib/local-library";

const eventName = "ej-library-change";
function getSnapshot() {
  try {
    return localStorage.getItem(LOCAL_LIBRARY_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(eventName, callback);
  };
}
function useLibrary() {
  return parseLibrary(useSyncExternalStore(subscribe, getSnapshot, () => "[]"));
}
function save(items: readonly SavedResource[]) {
  try {
    localStorage.setItem(LOCAL_LIBRARY_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(eventName));
    return true;
  } catch {
    return false;
  }
}
export function SaveResource({ resource }: { resource: SavedResource }) {
  const items = useLibrary();
  const [error, setError] = useState("");
  const saved = items.some((item) => item.id === resource.id);
  return (
    <div>
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => {
          const current = parseLibrary(getSnapshot());
          if (
            current.length >= LOCAL_LIBRARY_LIMIT &&
            !current.some((item) => item.id === resource.id)
          ) {
            setError("Your local library is full. Remove a resource before saving another.");
            return;
          }
          setError(
            save(toggleResource(current, resource)) ? "" : "Storage unavailable or full.",
          );
        }}
      >
        {saved ? "Remove from My Library" : "Save to My Library"}
      </button>
      {error && <p role="status">{error}</p>}
    </div>
  );
}
export function LibraryWorkspace() {
  const items = useLibrary();
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);
  function exportData() {
    const href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, resources: items }, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = "evans-jep-library.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 500);
    setMessage("Library export prepared.");
  }
  return (
    <section aria-labelledby="device-library">
      <h2 id="device-library">Saved resources and learning progress</h2>
      <p>
        Bookmarks and progress are stored on this browser only. They are not account records and can be
        seen by anyone using this browser profile. Do not save confidential material here.
      </p>
      <p>{items.length} of {LOCAL_LIBRARY_LIMIT} local resources saved.</p>
      <label>
        Resource type
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All resources</option>
          <option value="publication">Publications</option>
          <option value="engineering">Engineering</option>
          <option value="scripture">Scripture references</option>
          <option value="discussion">Discussions</option>
        </select>
      </label>
      {items.filter((i) => filter === "all" || i.kind === filter).length ? (
        <ul className="workspace-list">
          {items
            .filter((i) => filter === "all" || i.kind === filter)
            .map((item) => (
              <li key={item.id}>
                <Link href={item.href}>{item.title}</Link>
                <label>
                  Progress ({item.progress}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={10}
                    value={item.progress}
                    onChange={(e) => {
                      if (
                        !save(
                          updateProgress(parseLibrary(getSnapshot()), item.id, Number(e.target.value)),
                        )
                      )
                        setMessage("Storage unavailable.");
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMessage(
                      save(parseLibrary(getSnapshot()).filter((i) => i.id !== item.id))
                        ? "Removed."
                        : "Storage unavailable.",
                    )
                  }
                >
                  Remove
                </button>
              </li>
            ))}
        </ul>
      ) : (
        <p>No saved resources in this view.</p>
      )}
      <div className="workspace-actions">
        <button type="button" onClick={exportData}>
          Export local library
        </button>
        <button type="button" onClick={() => setConfirmClear(true)}>
          Clear local library
        </button>
      </div>
      {confirmClear && (
        <div>
          <p>Remove all saved resources and progress on this browser?</p>
          <button
            type="button"
            onClick={() => {
              setMessage(save([]) ? "Local library cleared." : "Storage unavailable.");
              setConfirmClear(false);
            }}
          >
            Confirm clear
          </button>{" "}
          <button type="button" onClick={() => setConfirmClear(false)}>
            Cancel
          </button>
        </div>
      )}
      <p role="status">{message}</p>
    </section>
  );
}

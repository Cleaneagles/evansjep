"use client";
import { useEffect, useState } from "react";
export function ComplimentaryReview() {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <section>
      <h2>Complimentary access review</h2>
      <p>
        Acceptance only. Use synthetic member and approved publication IDs. This does not process
        payment.
      </p>
      <form
        className="workspace-form"
        onSubmit={async (event) => {
          event.preventDefault();
          const code = new FormData(event.currentTarget);
          setBusy(true);
          try {
            const response = await fetch("/api/member/complimentary", {
              method: "POST",
              cache: "no-store",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(Object.fromEntries(code)),
            });
            const result = await response.json();
            setMessage(result.message ?? result.error ?? "Request unavailable.");
          } catch {
            setMessage("Service unavailable.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Member ID
          <input name="memberId" required maxLength={36} />
        </label>
        <label>
          Publication ID
          <input name="publicationId" required maxLength={36} />
        </label>
        <label>
          Action
          <select name="action">
            <option value="issue">Issue complimentary access</option>
            <option value="revoke">Revoke complimentary access</option>
          </select>
        </label>
        <button type="submit" disabled={busy}>
          Submit authorized operation
        </button>
      </form>
      <p role="status">{message}</p>
    </section>
  );
}
export function MemberEntitlements() {
  const [message, setMessage] = useState(""),
    [items, setItems] = useState<{ id: string; title: string; format: string }[]>([]);
  useEffect(() => {
    void fetch("/api/member/library", { cache: "no-store" })
      .then(async (r) => {
        const data = await r.json();
        if (r.ok) setItems(data.publications);
        else setMessage(data.error ?? "Account unavailable.");
      })
      .catch(() => setMessage("Account unavailable."));
  }, []);
  return (
    <section>
      <h2>Authorized editions</h2>
      <p role="status">{message}</p>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong> · {item.format.toUpperCase()}{" "}
              <a href={`/api/member/download/${item.id}`}>Download authorized edition</a>
            </li>
          ))}
        </ul>
      ) : (
        <p>No authorized editions are listed.</p>
      )}
    </section>
  );
}

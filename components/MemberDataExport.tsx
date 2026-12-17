"use client";
import { useState } from "react";

export function MemberDataExport() {
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function prepare() {
    if (!consent || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/member/data-export", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "export", consent: true }),
      });
      if (!response.ok) {
        const data = await response.json();
        setMessage(data.error ?? "Export unavailable.");
        return;
      }
      const data = await response.json();
      const href = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = href;
      link.download = "evans-jep-account-data.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 500);
      setMessage("Private account export prepared. Keep the downloaded file secure.");
    } catch {
      setMessage("Export unavailable. No file was prepared.");
    } finally {
      setConsent(false);
      setBusy(false);
    }
  }
  return (
    <section aria-label="Application account data export">
      <h2>Account data export</h2>
      <p>
        Export your verified account details, private profile, visible library, your forum records,
        inquiries, correspondence and publication access history. No provider credentials, other members’
        private data, operator audit records or protected publication files are included. Device-local
        spiritual reflections are excluded. This is not a complete provider data export.
      </p>
      <label>
        <input
          type="checkbox"
          checked={consent}
          disabled={busy}
          onChange={(e) => setConsent(e.target.checked)}
        />
        I understand this download contains private information and consent to preparing it on this
        device.
      </label>
      <button type="button" disabled={!consent || busy} onClick={prepare}>
        Prepare private account export
      </button>
      <p role="status">{busy ? "Preparing account export…" : message}</p>
    </section>
  );
}

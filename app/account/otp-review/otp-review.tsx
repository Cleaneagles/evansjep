"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

const roles = [
  ["operator", "Operator"],
  ["founder", "Founder"],
  ["school", "School client"],
  ["community", "Community client"],
] as const;

export function OtpReview() {
  const [role, setRole] = useState<(typeof roles)[number][0]>("operator");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(action: "request" | "confirm") {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/member/otp-review", {
        method: "POST", headers: { "Content-Type": "application/json" },
        cache: "no-store", redirect: "error",
        body: JSON.stringify(action === "request" ? { action, role } : { action, role, code }),
      });
      const result = await response.json();
      setMessage(result.message ?? result.error ?? "Request unavailable.");
      if (response.ok && action === "request") setSent(true);
      if (response.ok && action === "confirm") setSent(false);
    } catch { setMessage("Local acceptance service unavailable."); }
    finally { if (action === "confirm") setCode(""); setBusy(false); }
  }
  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit("confirm");
  }
  return <main style={{ maxWidth: 560, margin: "5rem auto", padding: "1.5rem" }}>
    <h1>Local Gmail activation</h1>
    <p>Synthetic Evans Jep Acceptance accounts only. Codes stay on this computer; do not paste them into chat.</p>
    <p>This page is unavailable on hosted deployments. The four aliases share one Gmail inbox.</p>
    <label htmlFor="otp-role">Synthetic identity</label>
    <select id="otp-role" value={role} disabled={busy} onChange={e => {
      setRole(e.target.value as typeof role); setCode(""); setSent(false); setMessage("");
    }}>
      {roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
    <p><button type="button" disabled={busy} onClick={() => void submit("request")}>Send Gmail sign-in code</button></p>
    {sent && <form onSubmit={confirm}>
      <label htmlFor="otp-code">Six-digit email code</label>
      <input id="otp-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
        pattern="[0-9]{6}" minLength={6} maxLength={6} required value={code}
        onChange={e => setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}/>
      <button type="submit" disabled={busy || code.length !== 6}>Verify code</button>
    </form>}
    <p role="status" aria-live="polite">{message}</p>
    <p>After sign-in, use the <Link href="/account">member account screen</Link> for identity checks and sign out before switching roles. Staff MFA enrollment requires separate verification.</p>
  </main>;
}

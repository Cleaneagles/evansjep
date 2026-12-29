"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Member = { name: string; emailVerified: boolean };
type Callback = { flow: "verify" | "recover"; userId: string; secret: string };
type Profile = { displayName: string; bio: string };

export function MemberReview() {
  const [challenge, setChallenge] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [profile, setProfile] = useState<Profile>({ displayName: "", bio: "" });
  const [callback, setCallback] = useState<Callback | null>(null);
  const [mode, setMode] = useState<"login" | "signup" | "recovery-request">("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/member/auth", { cache: "no-store" });
    const data = await response.json();
    setChallenge(response.status === 401 && data.mfaRequired === true);
    setMember(response.ok ? data.member : null);
    if (response.ok && data.member.emailVerified) {
      const result = await fetch("/api/member/profile", { cache: "no-store" });
      setProfile(result.ok ? await result.json() : { displayName: data.member.name, bio: "" });
    } else {
      setProfile({ displayName: "", bio: "" });
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const flow = params.get("flow");
    const userId = params.get("userId");
    const secret = params.get("secret");
    if ((flow === "verify" || flow === "recover") && userId && secret) {
      setCallback({ flow, userId, secret });
    }
    if (window.location.search) window.history.replaceState(null, "", "/account");
    void refresh().catch(() => setMessage("Account service unavailable."));
  }, [refresh]);

  async function submit(path: string, body: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(body),
      });
      const data = await response.json();
      setMessage(response.ok ? (data.message ?? "Profile saved.") : (data.error ?? "Request failed."));
      if (response.ok) {
        if (body.action === "verify-confirm" || body.action === "recovery-confirm") setCallback(null);
        await refresh();
        if (body.action === "login") setMessage("");
      }
    } catch {
      setMessage("Account service unavailable.");
    } finally {
      setBusy(false);
    }
  }

  function onAccountSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const body =
      mode === "signup"
        ? { action: mode, email, password, name: String(form.get("name") ?? "") }
        : mode === "login"
          ? { action: mode, email, password }
          : { action: mode, email };
    event.currentTarget.reset();
    void submit("/api/member/auth", body);
  }

  return (
    <section aria-label="Local member review">
      <p>
        Local engineering review only. Use synthetic test identities; do not enter real personal data.
      </p>
      {callback ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const password = String(new FormData(event.currentTarget).get("password") ?? "");
            void submit("/api/member/auth", {
              action: callback.flow === "verify" ? "verify-confirm" : "recovery-confirm",
              userId: callback.userId,
              secret: callback.secret,
              ...(callback.flow === "recover" ? { password } : {}),
            });
            event.currentTarget.reset();
          }}
        >
          {callback.flow === "recover" && (
            <label>
              New password{" "}
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={256}
                required
              />
            </label>
          )}
          <button type="submit" disabled={busy}>
            {callback.flow === "verify" ? "Verify email" : "Reset password"}
          </button>
          <button type="button" onClick={() => setCallback(null)}>
            Cancel
          </button>
        </form>
      ) : challenge ? (
        <form onSubmit={(event) => {
          event.preventDefault();
          const code = String(new FormData(event.currentTarget).get("code") ?? "");
          event.currentTarget.reset();
          void submit("/api/member/auth", { action: "totp", code });
        }}>
          <h2>Verify sign-in</h2>
          <p>Enter the six-digit code from your enrolled authenticator app.</p>
          <label>Authenticator code{" "}
            <input name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
              pattern="[0-9]{6}" minLength={6} maxLength={6} required />
          </label>
          <button type="submit" disabled={busy}>Verify code</button>
          <button type="button" disabled={busy} onClick={() => void submit("/api/member/auth", { action: "logout" })}>
            Cancel sign-in
          </button>
        </form>
      ) : member ? (
        <>
          <p>Signed in as {member.name || "member"}.</p>
          {member.emailVerified ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submit("/api/member/profile", profile);
              }}
            >
              <h2>Private profile</h2>
              <p>
                <label>
                  Display name{" "}
                  <input
                    value={profile.displayName}
                    onChange={(event) => setProfile({ ...profile, displayName: event.target.value })}
                    maxLength={120}
                    required
                  />
                </label>
              </p>
              <p>
                <label>
                  Bio{" "}
                  <textarea
                    value={profile.bio}
                    onChange={(event) => setProfile({ ...profile, bio: event.target.value })}
                    maxLength={1000}
                  />
                </label>
              </p>
              <button type="submit" disabled={busy}>
                Save profile
              </button>
            </form>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => void submit("/api/member/auth", { action: "verify-request" })}
            >
              Request email verification
            </button>
          )}
          <p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void submit("/api/member/auth", { action: "logout" })}
            >
              Sign out
            </button>
          </p>
        </>
      ) : (
        <>
          <form onSubmit={onAccountSubmit}>
            <h2>
              {mode === "signup"
                ? "Create test account"
                : mode === "login"
                  ? "Sign in"
                  : "Recover password"}
            </h2>
            {mode === "signup" && (
              <p>
                <label>
                  Name <input autoComplete="name" name="name" maxLength={120} required />
                </label>
              </p>
            )}
            <p>
              <label>
                Email <input name="email" type="email" autoComplete="email" maxLength={254} required />
              </label>
            </p>
            {mode !== "recovery-request" && (
              <p>
                <label>
                  Password{" "}
                  <input
                    name="password"
                    type="password"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "signup" ? 12 : 1}
                    maxLength={256}
                    required
                  />
                </label>
              </p>
            )}
            <button type="submit" disabled={busy}>
              {mode === "signup"
                ? "Create account"
                : mode === "login"
                  ? "Sign in"
                  : "Send recovery instructions"}
            </button>
          </form>
          <p>
            {mode !== "login" && (
              <button type="button" onClick={() => setMode("login")}>
                Sign in
              </button>
            )}{" "}
            {mode !== "signup" && (
              <button type="button" onClick={() => setMode("signup")}>
                Create test account
              </button>
            )}{" "}
            {mode !== "recovery-request" && (
              <button type="button" onClick={() => setMode("recovery-request")}>
                Forgot password
              </button>
            )}
          </p>
        </>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}

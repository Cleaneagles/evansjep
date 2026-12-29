"use client";

import { useRef, useState, type FormEvent } from "react";

export function ContactForm({initialMessage = ""}: {initialMessage?: string}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), message: data.get("message"), website: data.get("website") }),
      });
      const result = await response.json();
      if (response.status === 201 && result?.success === true) {
        form.reset();
        setMessage("Your message was received.");
      } else {
        setMessage(
          typeof result?.error === "string"
            ? result.error
            : "Your message could not be sent. Try again later.",
        );
      }
    } catch {
      setMessage("Your message could not be sent. Try again later.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <form className="contact-form reading" onSubmit={submit}>
      <label className="form-field">
        Email
        <input type="email" name="email" autoComplete="email" maxLength={254} required />
      </label>
      <label className="form-field">
        Message
        <textarea defaultValue={initialMessage} name="message" rows={6} minLength={10} maxLength={4000} required />
      </label>
      <div hidden>
        <label>
          Leave this field empty
          <input name="website" type="text" autoComplete="off" tabIndex={-1} />
        </label>
      </div>
      <button type="submit" className="primary-link" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
      <p role="status">{message}</p>
    </form>
  );
}

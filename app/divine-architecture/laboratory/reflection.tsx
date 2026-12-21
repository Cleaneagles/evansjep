"use client";
import { useState } from "react";
const fields = [
  "Scripture reference",
  "What does the passage explicitly say?",
  "Literary and historical context",
  "Possible interpretation and uncertainty",
  "Contemporary application",
  "Personal reflection",
];
export function Reflection() {
  const [answers, setAnswers] = useState<string[]>(fields.map(() => ""));
  function download() {
    const url = URL.createObjectURL(
      new Blob([fields.map((name, i) => name + "\n" + answers[i]).join("\n\n")], { type: "text/plain" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "scripture-study.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }
  return (
    <div className="workspace-form">
      <p>
        Your entries stay in page memory. Nothing is sent or saved automatically. An exported file can be
        read by anyone with access to it.
      </p>
      {fields.map((f, i) => (
        <label key={f}>
          {f}
          <textarea
            rows={3}
            maxLength={4000}
            value={answers[i]}
            onChange={(e) => setAnswers((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))}
          />
        </label>
      ))}
      <button type="button" onClick={download}>
        Export private study
      </button>
      <button type="button" onClick={() => setAnswers(fields.map(() => ""))}>
        Clear study
      </button>
    </div>
  );
}

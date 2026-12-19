"use client";
import { useState } from "react";
import { curriculum } from "../../../lib/learning-curriculum";
export function Assessment({ id }: { id: string }) {
  const item = curriculum[id];
  const [choice, setChoice] = useState<number | null>(null);
  if (!item) return null;
  return (
    <section>
      <h2>Knowledge check</h2>
      <p>{item.question}</p>
      <fieldset className="workspace-fields">
        <legend>Select one answer</legend>
        {item.options.map((option, i) => (
          <label key={option}>
            <input
              type="radio"
              name={"assessment-" + id}
              checked={choice === i}
              onChange={() => setChoice(i)}
            />
            {option}
          </label>
        ))}
      </fieldset>
      {choice !== null && (
        <p role="status">
          {choice === item.correct ? "Correct. " : "Review this concept. "}
          {item.explanation}
        </p>
      )}
    </section>
  );
}

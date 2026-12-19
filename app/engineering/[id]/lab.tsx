"use client";
import { useState } from "react";
import { queueBacklog, simulateIdempotency } from "../../../lib/engineering-lessons";
export function Lab({ kind }: { kind: "capacity" | "idempotency" }) {
  const [rate, setRate] = useState(6),
    [capacity, setCapacity] = useState(4),
    [duration, setDuration] = useState(10);
  const [replay, setReplay] = useState(false),
    [changed, setChanged] = useState(false);
  return (
    <section>
      <h2>Interactive model</h2>
      {kind === "capacity" ? (
        <>
          <p>
            Deterministic model, assuming constant whole-number job rates and an initially empty queue.
          </p>
          <div className="workspace-form">
            <label>
              Arrivals per second: {rate}
              <input
                type="range"
                min={0}
                max={20}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
              />
            </label>
            <label>
              Processing capacity: {capacity}
              <input
                type="range"
                min={1}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
              />
            </label>
            <label>
              Seconds: {duration}
              <input
                type="range"
                min={1}
                max={60}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </label>
          </div>
          <p role="status">Estimated backlog: {queueBacklog(rate, capacity, duration)} jobs.</p>
        </>
      ) : (
        <>
          <p>Simulate a request using the same operation reference.</p>
          <label>
            <input type="checkbox" checked={replay} onChange={(e) => setReplay(e.target.checked)} />{" "}
            Retry an existing operation
          </label>
          <label>
            <input
              type="checkbox"
              checked={changed}
              disabled={!replay}
              onChange={(e) => setChanged(e.target.checked)}
            />{" "}
            Change the original payload
          </label>
          <p role="status">{simulateIdempotency(replay, changed)}</p>
          <pre>
            <code>
              {
                "if (existingReference) {\n  if (payload !== originalPayload) rejectConflict();\n  else return originalResult;\n} else commitOnce();"
              }
            </code>
          </pre>
        </>
      )}
    </section>
  );
}

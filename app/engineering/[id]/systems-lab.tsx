"use client";
import { useState } from "react";
import { cacheLatency, serialAvailability, transactionOutcome } from "../../../lib/engineering-models";

export function SystemsLab({ kind }: { kind: "cache" | "reliability" | "transaction" }) {
  const [hits, setHits] = useState(80);
  const [count, setCount] = useState(3);
  const [debit, setDebit] = useState(30);
  const [commit, setCommit] = useState(true);
  return (
    <section>
      {kind === "cache" ? (
        <>
          <h2>Cache latency laboratory</h2>
          <p>Assume a cache hit takes 5 ms and a miss takes 100 ms in total. This model estimates mean latency, not tail latency.</p>
          <label>
            Cache hit rate: {hits}%
            <input type="range" min={0} max={100} value={hits} onChange={(e) => setHits(Number(e.target.value))} />
          </label>
          <p role="status">Mean latency: {cacheLatency(hits, 5, 100).toFixed(1)} ms.</p>
          <p>Experiment: compare zero, fifty and ninety percent hit rates. What does this model omit about stale data?</p>
        </>
      ) : kind === "reliability" ? (
        <>
          <h2>Serial dependency reliability</h2>
          <p>Assume every required component is independently available 99.9% of the time. All components must be available for the service to work.</p>
          <label>
            Required components: {count}
            <input type="range" min={1} max={20} value={count} onChange={(e) => setCount(Number(e.target.value))} />
          </label>
          <p role="status">Estimated availability: {serialAvailability(99.9, count).toFixed(3)}%.</p>
          <p>Experiment: add dependencies and observe the effect. Real failures may be correlated.</p>
        </>
      ) : (
        <>
          <h2>Transaction laboratory</h2>
          <p>Start with 100 synthetic credits. A debit either commits in full or leaves the original balance unchanged. This is a single-operation model, not a concurrent database.</p>
          <label>
            Requested debit: {debit}
            <input type="range" min={0} max={150} value={debit} onChange={(e) => setDebit(Number(e.target.value))} />
          </label>
          <label>
            <input type="checkbox" checked={commit} onChange={(e) => setCommit(e.target.checked)} /> Commit transaction
          </label>
          <p role="status">{debit > 100 ? "Rejected: insufficient balance." : commit ? "Committed." : "Rolled back."} Balance: {transactionOutcome(100, debit, commit)} credits.</p>
          <p>Experiment: try a debit larger than the balance, then roll back a valid debit.</p>
        </>
      )}
    </section>
  );
}

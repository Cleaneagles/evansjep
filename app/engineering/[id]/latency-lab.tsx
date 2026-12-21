"use client";

import { useState } from "react";

export function LatencyLab() {
  const [network, setNetwork] = useState(80);
  const [service, setService] = useState(120);
  const [storage, setStorage] = useState(100);
  const [budget, setBudget] = useState(350);
  const total = network + service + storage;
  return (
    <section aria-labelledby="latency-lab-title">
      <h2 id="latency-lab-title">Latency budget laboratory</h2>
      <p>Model a sequential request path. Change each stage to see whether the total fits your target. This is a simplified deterministic example, not a measured production workload.</p>
      <div className="workspace-fields">
        <label>Network: {network} ms<input type="range" min={0} max={500} step={10} value={network} onChange={e => setNetwork(Number(e.target.value))} /></label>
        <label>Service: {service} ms<input type="range" min={0} max={500} step={10} value={service} onChange={e => setService(Number(e.target.value))} /></label>
        <label>Storage: {storage} ms<input type="range" min={0} max={500} step={10} value={storage} onChange={e => setStorage(Number(e.target.value))} /></label>
        <label>Target budget: {budget} ms<input type="range" min={50} max={1500} step={50} value={budget} onChange={e => setBudget(Number(e.target.value))} /></label>
      </div>
      <p role="status">Total: {total} ms. {total <= budget ? `Within budget by ${budget - total} ms.` : `Over budget by ${total - budget} ms.`}</p>
      <p>Exercise: reduce the largest stage first, then compare the result with reducing a smaller stage. Parallel work, queueing and tail latency are outside this model.</p>
      <button type="button" onClick={() => { setNetwork(80); setService(120); setStorage(100); setBudget(350); }}>Reset latency experiment</button>
    </section>
  );
}

"use client";
import { useState } from "react";
import { boundedAdmission, distributeRequests, quorumOverlap } from "../../../lib/engineering-models";

export function TrafficLab() {
  const [requests, setRequests] = useState(24);
  const [servers, setServers] = useState(3);
  const [limit, setLimit] = useState(5);
  const result = boundedAdmission(requests, servers * 5, limit);
  return (
    <section>
      <h2>Traffic distribution and backpressure</h2>
      <p>One batch of requests, identical servers, five requests of capacity per server, and an initially empty shared queue. Round-robin distribution is illustrated before admission control.</p>
      <div className="workspace-form">
        <label>
          Incoming requests: {requests}
          <input type="range" min={0} max={100} value={requests} onChange={(e) => setRequests(Number(e.target.value))} />
        </label>
        <label>
          Servers: {servers}
          <input type="range" min={1} max={8} value={servers} onChange={(e) => setServers(Number(e.target.value))} />
        </label>
        <label>
          Queue limit: {limit}
          <input type="range" min={0} max={30} value={limit} onChange={(e) => setLimit(Number(e.target.value))} />
        </label>
      </div>
      <p>Offered requests per server: {distributeRequests(requests, servers).join(", ")}.</p>
      <p role="status">Processed: {result.processed}. Queued: {result.queued}. Rejected: {result.rejected}.</p>
      <p>Try reducing the server count. A bounded queue protects resources but does not guarantee that queued requests will finish.</p>
    </section>
  );
}

export function QuorumLab() {
  const [reads, setReads] = useState(2);
  const [writes, setWrites] = useState(2);
  const overlap = quorumOverlap(3, reads, writes);
  return (
    <section>
      <h2>Replica quorum overlap</h2>
      <p>Three fixed replicas. Select the number of replicas participating in a read and a write.</p>
      <div className="workspace-form">
        <label>
          Read replicas: {reads}
          <input type="range" min={1} max={3} value={reads} onChange={(e) => setReads(Number(e.target.value))} />
        </label>
        <label>
          Write replicas: {writes}
          <input type="range" min={1} max={3} value={writes} onChange={(e) => setWrites(Number(e.target.value))} />
        </label>
      </div>
      <p role="status">Minimum overlap: {overlap} replicas. {overlap ? "Intersection guaranteed." : "Disjoint read and write sets are possible."}</p>
      <p>Overlap alone does not guarantee linearizability. Version selection, concurrent writes, failures and the replication protocol also matter.</p>
    </section>
  );
}

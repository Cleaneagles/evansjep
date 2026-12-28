// Teaching models, not production measurements.
export function cacheLatency(hitPercent: number, hitMs: number, missMs: number) {
  const fraction = hitPercent / 100;
  return fraction * hitMs + (1 - fraction) * missMs;
}

export function serialAvailability(componentPercent: number, count: number) {
  return 100 * (componentPercent / 100) ** count;
}

export function transactionOutcome(balance: number, debit: number, commit: boolean) {
  if (debit > balance || !commit) return balance;
  return balance - debit;
}

export function distributeRequests(requests: number, servers: number) {
  return Array.from({ length: servers }, (_, index) =>
    Math.floor(requests / servers) + (index < requests % servers ? 1 : 0),
  );
}

export function quorumOverlap(replicas: number, reads: number, writes: number) {
  return Math.max(0, reads + writes - replicas);
}

export function boundedAdmission(arrivals: number, capacity: number, queueLimit: number) {
  const processed = Math.min(arrivals, capacity);
  const queued = Math.min(arrivals - processed, queueLimit);
  return { processed, queued, rejected: arrivals - processed - queued };
}


// Integer basis points avoid rounding ambiguity in this teaching model.
export function errorBudget(total: number, failures: number, targetBasisPoints: number) {
  const allowed = Math.floor(total * (10000 - targetBasisPoints) / 10000);
  return {
    allowed,
    remaining: allowed - failures,
    successPercent: total === 0 ? null : (total - failures) / total * 100,
    meets: total === 0 ? null : failures <= allowed,
  };
}

export function retrievalMetrics(relevantTotal: number, truePositives: number, falsePositives: number) {
  const retrieved = truePositives + falsePositives;
  return {
    precision: retrieved === 0 ? null : truePositives / retrieved,
    recall: relevantTotal === 0 ? null : truePositives / relevantTotal,
  };
}

export function releaseDecision(build: boolean, checks: boolean, authorized: boolean, promoted: boolean, healthy: boolean | null) {
  if (!build || !checks || !authorized) return "Hold promotion";
  if (!promoted) return "Eligible for authorized promotion";
  if (healthy === null) return "Await live verification";
  return healthy ? "Live verification passed" : "Recover and verify";
}

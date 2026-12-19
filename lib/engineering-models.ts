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

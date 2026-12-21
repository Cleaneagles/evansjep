// Synthetic educational models; no external tools or models are invoked.
export function agentDecision(input: {
  authenticated: boolean;
  inScope: boolean;
  validArguments: boolean;
  write: boolean;
  approved: boolean;
  dependencyReady: boolean;
  failed: boolean;
  idempotent: boolean;
}) {
  if (!input.authenticated || !input.inScope || !input.validArguments) return "Denied";
  if (input.write && !input.approved) return "Awaiting approval";
  if (!input.dependencyReady) return "Waiting for dependency";
  if (input.failed) return input.idempotent ? "Retry eligible" : "Manual reconciliation required";
  return "Eligible for execution";
}

export function classificationMetrics(tp: number, fp: number, fn: number, tn: number) {
  const ratio = (a: number, b: number) => (b === 0 ? null : a / b);
  return {
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    accuracy: ratio(tp + tn, tp + fp + fn + tn),
  };
}

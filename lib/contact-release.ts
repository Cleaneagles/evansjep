// Source-controlled public release barrier. Hosted contact is not accepted yet.
// Environment flags alone must never authorize an unverified provider.
export function contactProviderAccepted(): boolean {
  return false;
}

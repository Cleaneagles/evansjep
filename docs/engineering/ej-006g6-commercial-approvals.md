# EJ-006G.6 — Commercial approvals

The two sample enquiries use the existing school and community website fixtures. All decisions affect examples only. The original delivery walkthrough remains independent.

## Try the workflow

Open /client-workspace locally, then choose **Explore proposal approvals**. The walkthrough at /client-workspace/approvals is also eligible in a Vercel preview. It resets on reload, has no network mutations and is hidden from Vercel production. All illustrative content in this walkthrough may be inspected by visitors.

1. As operator, qualify or decline the school enquiry. Prepare an essential or expanded scope.
2. As founder, review the line items, duration and exclusions. Return the proposal for another revision or approve the quotation and scope.
3. As operator, share the approved revision. This changes only the example client's view.
4. As school client, request changes or confirm the shared scope. Changes require fresh operator preparation and founder approval. Switch to the community client to check project separation.
5. As operator, simulate recording a separate agreement against the confirmed revision. As founder, review the history and authorize simulated onboarding. No signature, contract, invoice, email, real onboarding or payment is produced.

The example uses the existing NGN amounts in integer minor units. The 14-day validity from preparation, two scope options and eight-revision cap are proposed fixture assumptions. An expired pending quotation must be replaced or declined. The operator can decline once the revision cap is reached. The authorized agreement step closes the quotation expiry window.

## Assigned local member mode

This section records the G6 baseline. [EJ-006G.7](ej-006g7-commercial-journal.md) replaces the transient server store with a disabled-by-default persistent acceptance journal.

The separate /account/commercial page uses the existing local Appwrite acceptance session. Enable only in an isolated, single-process local review using the existing member acceptance configuration, EJ_COMMERCIAL_REVIEW=true, and four distinct verified synthetic account IDs in the EJ_COMMERCIAL_* variables in .env.example. Restart after changing assignments. Open the assigned review from /account and select **Refresh enquiries** after each other participant acts. No new accounts, labels, keys or hosted resources are created by this change.

The /api/member/commercial route checks the configured loopback authority, origin on mutations, acceptance target, verified current member and assigned role for each request. It accepts only id, operation and version. Client roles are scoped to one fixture and receive only shared versions. The operator and founder see both fixtures and a sequence of successful decisions with role, timestamp, revision and version. Session identity, quote amounts, approval metadata and timestamps cannot be supplied through the command body. Stale decisions return 409. Each accepted action replaces the record and history together within a single synchronous process step. The service has no connection to the contact database.

The member store resets on restart and is unsuitable for multiple processes or persistent records. Demonstration controls in the browser carry no authority over the member service. Fixture history is transient and role-attributed. Durable identity-linked audit, failure logging, approved agreement evidence, server-side MFA controls, transactional persistence, expiry and privacy policies, and independent operator review remain outstanding for real operations.

## Verification and recovery

- Baseline 73cb5677ce0c passed both [branch](https://github.com/Cleaneagles/evansjep/actions/runs/52454670902) and [pull request](https://github.com/Cleaneagles/evansjep/actions/runs/52454677449) checks including browser and disposable SQL jobs.
- Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/commercial*.test.mts` on Node 24. All 14 commercial tests passed in the local review. The standalone scratch environment lacks the full npm install. Use repository CI for dependency-backed tests.
- Run `npm run verify` and `npm run test:publishing`. The new browser tests exercise both review roles and the client, revision history, mobile width, axe in two appearances, lack of submission, noindex, reset and disabled member access. The member review script checks the disabled gate and origin rejection.
- Before considering hosted use, independently exercise all four signed-in identities on the isolated provider, including revocation between requests, direct access denial, two simultaneous operators, and stale approval after a scope revision. Live acceptance and independent review remain separate from synthetic test results.
- Disable EJ_COMMERCIAL_REVIEW and restart to clear the assigned review. Revert this increment on the review branch to remove the walkthrough. No database rollback is needed.

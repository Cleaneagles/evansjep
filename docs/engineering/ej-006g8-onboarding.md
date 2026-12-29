# EJ-006G.8 — Client registration and delivery review

## What to exercise

Open /client-workspace/approvals locally. The sample role selector affects only temporary fictional data. The assigned /account/commercial path uses the [G7 acceptance configuration](ej-006g7-commercial-journal.md), a verified member session, and the same server-side decision rules. Its account and organization come from the existing assignments and enquiry. There is no general account creation, organization directory, contact intake or outbound communication.

1. Qualify, prepare, approve, share and confirm a sample scope. Record the sample agreement as operator and authorize onboarding as founder.
2. As the assigned client, register the organization for that scope. The server records the authenticated actor, organization snapshot and revision. The request carries only the enquiry ID, expected version and action.
3. As operator, check the assignment and verify or decline. As founder, activate or decline a verified registration. Decline ends registration and leaves the result visible.
4. Submit each milestone as operator. The client accepts or requests changes. Only acceptance advances the current item. The agreed quote supplies the ordered items. The founder can close after the last acceptance. The journal reserves room for completion and revocation within its 64-row limit. If rework is unavailable, pause and review the dataset before proceeding. Never accept work to bypass capacity.
5. As founder, revoke an active engagement. On the next read the client loses the enquiry and staff retain its history. The browser cannot erase data already received. This action does not disable the underlying sign-in account. Closed engagements also support revocation.

The API refreshes the session after reading the journal and before appending a decision, then checks again before sending a projection. An identity change during provider insertion remains a race. A provider transaction or equivalent authorization control is necessary before real use. Conflicting writes for one version use G7's unique row. Re-read after a conflict or uncertain response.

## Independent continuity check

The read-only Node 24 command below is for an authorized, seeded acceptance project with a read-only rows key in APPWRITE_COMMERCIAL_KEY and seeding disabled. It verifies both streams and prints a JSON array of stream hashes, sequence numbers and payload digests. Store each successful output separately under independent access controls outside Git and CI logs. Never overwrite the trusted copy or use a replacement baseline to bypass an error.

- Run `node scripts/check-commercial-history.mjs --initial` once after independent baseline review.
- Run `node scripts/check-commercial-history.mjs --compare /secure/path/previous.json` for subsequent reviews. Preserve a new output only on exit code zero.
- On failure, disable review, retain both the trusted copy and available evidence, and investigate access, assignment and sequence changes. A checkpoint covers history only through its recorded position. Later suffix loss and compromise of both stores remain possible. The two stream reads are independent.

There is no automatic archival, signed timestamp, deletion or retention period. Assign an independent records owner and establish retention, legal holds, recovery and deletion procedures before using real client data. For rollback disable review and preserve the dataset. Older code cannot replay new events. Use a compatible reader for recovery.

## Release assessment

Keep production disabled. The acceptance project reported paused during preparation. No hosted permission tests or data writes were performed. After authorized restoration, inspect table and index readiness and run the G7 access matrix. Confirm direct client denial, verified sign-in, revocation, session expiry, simultaneous submissions, refresh after restart and independently retained checkpoints with synthetic accounts. Record the tested commit and redacted results. Staff MFA, organization ownership evidence, independent security review, real account lifecycle and retention approval remain open.

Local verification uses Node 24 with `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/commercial-{approvals,journal,review,workspace}.test.mts` in Bash. All 28 focused tests passed. The extended browser test exercises registration, rework, acceptance and revocation at 320 px with light and dark accessibility scans. See the pull request for full CI results.

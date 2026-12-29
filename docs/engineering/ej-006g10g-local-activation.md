# EJ-006G.10G — Isolated activation readiness and operator procedure

## Live infrastructure evidence

The NYC Evans Jep Acceptance project is active on its existing free plan. The OAuth connector cannot read project services or project keys because of missing scopes; the following changes were performed and confirmed only through the authenticated acceptance console. Canonical production was not accessed or changed.

| Resource | Verified state |
| --- | --- |
| EJ G10G Directory Read | Created with only users.read; one-week expiration |
| EJ G10G Session Exchange | Created with only sessions.write; one-week expiration |
| EJ Acceptance — Synthetic Staff | Created; zero members |
| EJ Acceptance — Synthetic School | Created; zero members |
| EJ Acceptance — Synthetic Community | Created; zero members |
| Four existing synthetic identities | Present, previously observed as active but unverified and never signed in; staff MFA not enrolled |
| Commercial journal | Previously provisioned with no table roles and row security; no seed authorized by this phase |

The console allows the user to retrieve each key from its list entry. We have not copied, transmitted or embedded the secret values. The two keys are intentionally temporary and their scopes are minimal for these operations. They do not provide row write or team administration access. The session key can create/update/delete sessions within the acceptance project and is sensitive even though the project is synthetic. Revoke both after the exercise; key expiration does not automatically revoke issued sessions.

Zero memberships are deliberate. Do not invite or assign people to teams until the identities have been individually verified. Do not grant any table/row permissions to these teams. The staff team requires a distinct authorized administrator for membership management; a single mailbox does not prove independent staff authority. Keep real clients excluded.

## User-assisted local activation

Use a clean checkout of this draft review branch on a computer with Node.js 24, Git and npm. Do not overwrite a working checkout or copy .env files from another project. An ordinary desktop terminal on a trusted computer is required; do not use a recorded/shared session, chat, or cloud-hosted terminal for credential entry.

```sh
git clone --branch review/ej-006g10g-local-activation --single-branch https://github.com/Cleaneagles/evansjep.git evansjep-otp-review
cd evansjep-otp-review
npm ci
npm run build
npm run otp:local
```

The build must occur **before** credentials are entered. Start in a fresh terminal without other project secrets. The launcher refuses hosted/CI environments, non-interactive terminals, .env files other than .env.example and .vercel linkage. If an existing checkout fails, use a new directory rather than deleting its configuration.

1. In the isolated project's API Keys page, privately retrieve the Directory Read and Session Exchange keys in the corresponding prompts. Type ISOLATED to confirm the scope. Do not paste secrets into Git or chat.
2. Open Auth > Users in the same project and copy the four exact existing user IDs for their corresponding synthetic role prompts. The launcher reads the existing directory to derive the exact aliases. Every account must match its expected role name, ID and active status; the four distinct plus aliases must belong to one inbox. It never registers users or sends email at this point.
3. The launcher prints only role and verification/MFA status. It starts the built app bound to **127.0.0.1:4179**. Open http://127.0.0.1:4179/account/otp-review on that computer. No public tunnel or deployment. The process receives only OS essentials and the required acceptance environment; all other feature flags are disabled. The key values stay in process memory and the child environment, not a file; privileged local processes may still inspect them. Linux terminal echo suppression was tested with dummy credentials. Windows terminal behavior has not been exercised here.
4. Select the operator, click Send Gmail sign-in code, and enter that code directly in the local browser. Read Gmail on your phone if desired, but open any subsequent local verification link **on the same computer**. Inspect /account and use the existing verification action if email is still unverified. Do not use the console's Verify Email override. Actual OTP does not by itself establish email verification.
5. Sign out and repeat for founder, school and community. The launcher restricts the alternate member authentication route to session sign-out, enrolled-factor challenge and assigned-account email verification; registration, password login and account recovery are denied.
6. Record only role, result, and timestamp. Never record codes, aliases, session secrets, or authenticator enrollment secrets. Stop the process with Ctrl+C. Revoke synthetic sessions and both keys after the exercise. A session exchange must pass live before its credential is considered accepted. Do not turn on commercial review, assign memberships, or enroll MFA by toggling a flag without an actual verified authenticator.

Use `npm run otp:check` for a standalone read-only preflight (no server or email; same private inputs and clean installed checkout). It is a separate command, not a substitute for the actual session test.

## Engineering evidence and limits

The previous G10F candidate passed both CI jobs. The new launcher has six dependency-free tests covering clean checkout and hosted refusal, runtime environment isolation, pre-provider input validation, exact directory identity and alias matching, alternate authentication denial, and CLI refusal without an interactive terminal. A Linux pseudo-terminal run used a disposable mocked provider SDK with dummy credentials; input was not echoed and no raw alias appeared in its output. No live directory key, session exchange, verification email or user OTP was used by those tests. Built-app HTTP tests cover the alternate-flow denial cases. Exact candidate CI is a separate gate.

Meaningful live acceptance still requires the user's four interactive sign-ins and verified-email checks, real staff TOTP enrollment and challenge, precise membership assignment and raw journal isolation. The connector lacks the required project scopes and there is no secure local secret-transfer path from the cloud browser to the user's machine. Do not expose secrets or deploy the loopback-only interface as a workaround.

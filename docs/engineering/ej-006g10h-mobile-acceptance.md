# EJ-006G.10H-M.1–M.3 — Android-only acceptance toolkit (review candidate)

## Authority and scope

Stacked on the G10G local-activation candidate at commit `2cd9094c7e98fa6e5f894c987973ea2ce3afdc7d`.
This is an original terminal-only alternative for an operator who has an Android phone but no trusted desktop.
It does not open a port, create a website, use a public tunnel, change provider settings or start Next.js.
No live OTP, provider session, email verification, MFA mutation, team membership, journal seed, payments or
production access is performed by engineering or CI. M4 is a separate interactive, user-approved exercise.
The original desktop route remains intact and its live integration is independently gated.

## Source and dependency qualification

| Component | Adoption | Evidence / license |
| --- | --- | --- |
| [Existing Evans Jep OTP boundary](ej-006g10f-otp-boundary.md) | Reuse exact identity mapping, directory check, four-role coordinator, nonce binding, 60s cooldown, 10min expiry and five attempts | Existing project source; not forked |
| [Appwrite Node SDK](https://github.com/appwrite/sdk-for-node/tree/33.0.0) | Retain 33.0.0, use exact object parameters; inspect the versioned Account implementation and Token/Session models | BSD-3-Clause; exact root lockfile integrity |
| [Undici](https://github.com/nodejs/undici) | Existing SDK transport 6.29.2; MockAgent with network denied in SDK adapter contract test | MIT; root lockfile |
| JSON-bigint 1.0.0 and bignumber.js 9.3.1 | Existing SDK dependency closure only | MIT; root lockfile |
| [Termux](https://f-droid.org/packages/com.termux/) / [package sources](https://github.com/termux/termux-packages) | External Android environment, not copied or embedded; native ARM64 Node 24 required | Install signed F-Droid distribution and official repositories; runtime/device qualification pending |
| [Appwrite CLI](https://github.com/appwrite/sdk-for-cli) | Documentation/reference only; general administrative CLI not installed or used for identity acceptance | No new code or dependency |
| [Aegis](https://github.com/beemdevelopment/Aegis) | External authenticator option for separately approved M5, not used to generate synthetic MFA evidence | No bundled code; install only from official identified distribution |
| [Android SDK](https://github.com/appwrite/sdk-for-android) | Deferred; native APK would create a separate build/signing/permission scope | BSD-3-Clause; reference only |

The mobile package contains the exact four-package subset of the existing root npm lock,
with no new third-party dependency and no platform-specific Next.js/SWC installation.
A unit test compares the entire four-entry closure against the root lock. A future root SDK
upgrade must update both locks and requalify the mobile adapter. No arbitrary version ranges,
third-party install scripts or copied open-source application assets.

The SDK v33.0.0 tagged source declares token-ID session exchange (`createSession({ tokenId, secret })`)
and `createEmailVerificationOTP()` / `updateEmailVerificationOTP({ userId, secret })`.
The provider's documented account-creation fallback for an unknown email remains a residual race
after directory validation. Avoid any concurrent fixture administration. The shared coordinator
fails closed if a returned token's identity does not exactly match the assigned account; the actual
provider token response contract is still to be verified live. Do not weaken that check in the phone
or use an admin-created session as a workaround.

## M1 device preflight (no credentials)

1. Use a trusted, updated, unrooted ARM64 Android device with a screen lock. No screen recording,
   remote control, shared terminal, untrusted keyboard, keyboard clipboard synchronization,
   untrusted accessibility service, proxy, custom TLS overrides or shared storage. If unsure, stop.
   The device itself is the trust boundary; Termux is not a tamper-proof security sandbox.
2. Install Termux only via its F-Droid distribution: https://f-droid.org/packages/com.termux/ .
   Follow the official package manager instructions. Do not use a random APK, GitHub build
   obtained from another party, PRoot/SSH/cloud instance or root. Termux upstream warns that
   GitHub APK builds use a publicly shared test signing key.
3. In the native Termux terminal update the official package index, identify the available Node
   package, and install Git and Node 24 only if the official package source offers the supported
   version. For example, `pkg update`, `pkg search nodejs`, `pkg show nodejs-lts`.
   If the currently distributed version is not 24, stop and report the version; do not downgrade
   from arbitrary repositories. npm may be a separate official package. Confirm `node -v`,
   `npm -v`, `uname -m`. Do not copy secrets or run commands containing secrets.
4. Clone the reviewed branch in Termux private HOME (never /sdcard), pin the final approved
   commit after CI, and install only the nested locked package:

   ```sh
   cd "$HOME"
   git clone --branch review/ej-006g10h-mobile-acceptance --single-branch https://github.com/Cleaneagles/evansjep.git evansjep-mobile-review
   cd evansjep-mobile-review
   git rev-parse HEAD
   npm ci --prefix scripts/mobile-acceptance --ignore-scripts
   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/mobile-acceptance/launch.mjs --doctor
   ```

   Confirm the SHA against the independently approved PR before installing. The doctor must report
   PASS before any credential entry. It validates real private Termux paths, ARM64, Node 24,
   interactive TTY, absence of env files/hosted markers and insecure environment overrides, exact
   SDK version and required methods. These checks cannot attest a device is uncompromised.
   If the native runtime is incompatible or Node/SDK not available, stop at M1; no unsafe fallback.
   The assistant must not collect terminal screenshots containing secrets.

## M4 — later, explicit user participation required

Only after M1 on the actual device, review/CI and separately authorized live activation:

- Use `--check` in place of `--doctor` to perform read-only directory validation. Type ISOLATED
  and enter the two already-created restricted acceptance keys and four exact existing IDs
  privately at the hidden prompts. No key in a command, .env, Git, app storage, chat or screenshot.
  The key scopes/expiration are independently checked by the approved administrator. Clipboard
  may expose data to other software; prefer manual entry or a trusted local arrangement, and
  clear clipboard after use. Never send keys to an assistant. No hosted deployment.
- Use `--activate` only after separate live authorization. It repeats the preflight, requires the
  explicit ACTIVATE SYNTHETIC ONLY phrase, then asks for a distinct SEND confirmation per role.
  The owner reads the sign-in code in Gmail and types it privately. The shared coordinator
  rechecks the directory before requesting and exchanging, retains the token in memory, and bounds
  attempts. A malformed code is not forwarded. No auto-resend. Explicit provider throttling stops.
- A fresh session-only client checks the expected ID and email, current session and expiry.
  If verification is needed, a separate VERIFY confirmation requests a new email verification
  code. The provider-returned ID must match; the verification is independently re-read from the
  session and directory. No console verified-email override. Sign-in alone is not verification.
- Each acquired session is revoked in a finally block before the next role. A failed revocation
  or ambiguous exchange stops the whole exercise and requires isolated console inspection and
  session revocation. Cancel/abort similarly stops. Do not auto-retry, particularly after process
  loss or an uncertain server response. A previously sent email token may survive locally cleared
  state until provider expiry. Acknowledged session revocation is not independent console evidence.
  A checkout-local exclusive empty lock prevents concurrent launch in the same checkout. If a
  process dies and leaves the lock, stop: inspect/revoke sessions, wait out pending codes and
  replace credentials before authorizing any retry. Do not start a second checkout to evade the lock.
- The runner only prints role/result, not actual aliases, IDs, codes, keys, session IDs/secrets
  or provider errors. The user's independent participation is mandatory. One inbox does not
  prove separate staff control. Verify all provider sessions are gone and revoke both keys after
  the authorized exercise, including if the phone process is killed.

## M5/M6 and independent acceptance

The runner intentionally refuses accounts with MFA enabled and never enrolls, disables, overrides
or simulates MFA. The subsequent phase needs explicit authorized authenticator enrollment and a
fresh sign-in challenge, user-confirmed in a real authenticator (e.g. Aegis), not a second email code
from the same inbox. Do not print a TOTP seed into terminal scrollback; design approved secure
on-device enrollment transfer and recovery before M5. Organizational memberships, direct journal
permissions and browser/full application integration remain unverified. Three teams stay empty;
no journal rows are seeded. CI, device checks, provider flow and independent review are distinct
gates. Keep this branch draft, no merge or production release.

## Verification

Dependency-free regression command:
```sh
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/otp-challenge.test.mts tests/otp-local.test.mts tests/otp-mobile.test.mts
```
The tests use only synthetic mocked users, codes, tokens and sessions. The full repository CI
also runs `tests/otp-mobile-sdk.test.mts`, using the installed real pinned SDK and Undici's
network-denying MockAgent. Verify exact candidate CI before device execution. Android actual
hardware test, real Gmail/verification, MFA and application integration have not been performed.

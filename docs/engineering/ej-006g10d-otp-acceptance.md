# EJ-006G.10D — Local OTP activation candidate

This is a **review-only** implementation, not evidence of successful live authentication. No OTP emails were sent by this commit.

## Boundary

- Isolated NYC project `evans-jep-acceptance` only.
- Requires `EJ_MEMBER_REVIEW=true`, `EJ_APPWRITE_ACCEPTANCE=true`, `EJ_OTP_REVIEW=true`, loopback `EJ_MEMBER_ORIGIN` and four distinct `EJ_COMMERCIAL_*` user IDs.
- No Vercel or hosted access, no account creation, no verification override, no passwords, no MFA bypass, no journal seeding.
- Request bodies allow only a predefined role and, on confirmation, a six-digit code. Email and user ID are server selected, never supplied by browser.
- The Appwrite Email OTP API is invoked only by an explicit click. Rate limits, provider behavior, email deliverability, session verification and authenticator MFA must be tested independently before acceptance.
- The session cookie is the existing HTTP-only, SameSite=strict local review cookie.
- The shared Gmail inbox is not independent mailbox evidence.

## Test procedure

1. In the local development environment, configure the four actual acceptance user IDs privately and turn on the three isolated review switches.
2. Start the application bound to the configured loopback origin. Open `/account/otp-review` on the computer.
3. Choose one identity and click **Send Gmail sign-in code**. Read its Gmail message on the phone. Enter the code only on the local page.
4. Inspect the authenticated session, email verification state, MFA requirements and membership assignments in Appwrite. Do not infer verification from a successful OTP alone.
5. Sign out and repeat for each identity. Test wrong role, wrong code, expired code, replay, rate limits and account disablement.
6. For staff, separately enroll TOTP through an approved flow and verify MFA before granting journal access. This candidate does not implement enrollment.
7. Keep `EJ_COMMERCIAL_REVIEW=false` until team membership and cross-client isolation pass.

Disable `EJ_OTP_REVIEW` and restart to close the interface. Production is unchanged.

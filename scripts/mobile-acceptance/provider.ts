// The only production SDK adapter used by the local mobile review. No runtime env or keys exported.
import { Account, Client, Users } from "node-appwrite";
import { ACCEPTANCE_ENDPOINT, ACCEPTANCE_PROJECT } from "../../lib/appwrite/acceptance.ts";
import type { MobileProvider } from "../../lib/appwrite/otp-mobile.ts";

export function mobileProvider(directoryKey: string, sessionKey: string): MobileProvider {
  if (!directoryKey.trim() || !sessionKey.trim() || directoryKey.trim() === sessionKey.trim()) {
    throw new Error("Two distinct isolated keys required");
  }
  const base = () => new Client().setEndpoint(ACCEPTANCE_ENDPOINT).setProject(ACCEPTANCE_PROJECT);
  const directory = new Users(base().setKey(directoryKey));
  const sessionAccount = (secret: string) => new Account(base().setSession(secret));
  const publicAccount = () => new Account(base());
  const exchangeAccount = () => new Account(base().setKey(sessionKey));
  return {
    directory: userId => directory.get({ userId }),
    // No admin key on token creation (provider client limits remain active).
    issue: identity => publicAccount().createEmailToken({ userId: identity.userId, email: identity.email }),
    exchange: (tokenId, code) => exchangeAccount().createSession({ tokenId, secret: code }),
    discard: session => sessionAccount(session.secret).deleteSession({ sessionId: "current" }),
    member: secret => sessionAccount(secret).get(),
    currentSession: secret => sessionAccount(secret).getSession({ sessionId: "current" }),
    requestVerification: secret => sessionAccount(secret).createEmailVerificationOTP(),
    confirmVerification: (secret, userId, code) =>
      sessionAccount(secret).updateEmailVerificationOTP({ userId, secret: code }),
  };
}

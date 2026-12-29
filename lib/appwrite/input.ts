import { z } from "zod";

const email = z.email().max(254);
const password = z.string().min(12).max(256);
const token = z.string().min(1).max(512);
const userId = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/u);
export const authInput = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("signup"),
    email,
    password,
    name: z.string().trim().min(1).max(120),
  }),
  z.strictObject({ action: z.literal("login"), email, password: z.string().min(1).max(256) }),
  z.strictObject({ action: z.literal("totp"), code: z.string().regex(/^[0-9]{6}$/u) }),
  z.strictObject({ action: z.literal("logout") }),
  z.strictObject({ action: z.literal("verify-request") }),
  z.strictObject({ action: z.literal("verify-confirm"), userId, secret: token }),
  z.strictObject({ action: z.literal("recovery-request"), email }),
  z.strictObject({ action: z.literal("recovery-confirm"), userId, secret: token, password }),
]);

export const profileInput = z.strictObject({
  displayName: z.string().trim().min(1).max(120),
  bio: z.string().trim().max(1000),
});

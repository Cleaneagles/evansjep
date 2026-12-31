// Public correspondence only. Do not include account login or recovery identities.
const email = "hello@evansjep.com";

export const publicContact = {
  email,
  href: `mailto:${email}`,
} as const;

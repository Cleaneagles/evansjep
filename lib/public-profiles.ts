type PublicProfile = Readonly<{
  id: string;
  name: string;
  href: `https://${string}`;
}>;

// Only founder-supplied, observed profile destinations belong in this public
// register. Unconfirmed/private contact details must remain outside public Git.
export const publicProfiles = [
  { id: "github", name: "GitHub", href: "https://github.com/evansjep" },
  { id: "youtube", name: "YouTube", href: "https://www.youtube.com/@realevansjep" },
  { id: "tiktok", name: "TikTok", href: "https://www.tiktok.com/@evansjep" },
  { id: "reddit", name: "Reddit", href: "https://www.reddit.com/user/evansjep/" },
] as const satisfies readonly PublicProfile[];

export const publicIdentitySameAs = publicProfiles.map((profile) => profile.href);

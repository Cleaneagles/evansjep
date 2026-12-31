import { publicProfiles } from "@/lib/public-profiles";

export function PublicProfileLinks() {
  return (
    <nav className="ej-profile-links" aria-label="Official profiles">
      <ul>
        {publicProfiles.map((profile) => (
          <li key={profile.id}>
            <a href={profile.href} rel="noreferrer">
              {profile.name} <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

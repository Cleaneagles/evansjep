import type { ReactNode } from "react";

export function EnvironmentHero({ title, intro, image, children }: {
  title: string;
  intro?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <header className={image ? "environment-hero" : "environment-hero environment-no-media"}>
      {image && <div className="environment-image" style={{ backgroundImage: `url("${image}")` }} aria-hidden="true" />}
      <div className="environment-copy">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </header>
  );
}

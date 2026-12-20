import type { ReactNode } from "react";

export function EnvironmentHero({ title, intro, image, children, label, position }: {
  title: string;
  label?: string;
  position?: "center" | "left" | "right";
  intro?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <header className={image ? "environment-hero" : "environment-hero environment-no-media"}>
      {image && <div className="environment-image" style={{ backgroundImage: `url("${image}")`, backgroundPosition: position === "left" ? "25% center" : position === "right" ? "75% center" : "center" }} aria-hidden="true" />}
      <div className="environment-copy">
        {label && <span className="environment-label">{label}</span>}
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </header>
  );
}

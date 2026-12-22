import type { ReactNode } from "react";

export function EnvironmentHero({ title, intro, image, children, label, position, compact = false }: {
  title: string;
  label?: string;
  compact?: boolean;
  position?: "center" | "left" | "right";
  intro?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`environment-hero${image ? "" : " environment-no-media"}${compact ? " environment-compact" : ""}`}>
      {image && <div className="environment-image" style={{ backgroundImage: `url("${image}")`, backgroundPositionX: position === "left" ? "25%" : position === "right" ? "75%" : "center" }} aria-hidden="true" />}
      <div className="environment-copy">
        {label && <span className="environment-label">{label}</span>}
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </header>
  );
}

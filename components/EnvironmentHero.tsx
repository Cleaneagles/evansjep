import { CinematicBackground, type CinematicProps } from "@/components/CinematicBackground";
import type { ReactNode } from "react";

export function EnvironmentHero({ title, intro, image, children, label, position, cinematic, compact = false }: {
  title: string;
  cinematic?: CinematicProps;
  label?: string;
  compact?: boolean;
  position?: "center" | "left" | "right";
  intro?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <header className={`environment-hero${image || cinematic ? "" : " environment-no-media"}${compact ? " environment-compact" : ""}${cinematic ? " environment-cinematic" : ""}`}>
      {cinematic && <CinematicBackground {...cinematic} />}
      {!cinematic && image && <div className="environment-image" style={{ backgroundImage: `url("${image}")`, backgroundPositionX: position === "left" ? "25%" : position === "right" ? "75%" : "center" }} aria-hidden="true" />}
      <div className="environment-copy">
        {label && <span className="environment-label">{label}</span>}
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </header>
  );
}

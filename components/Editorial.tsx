import { EnvironmentHero } from "@/components/EnvironmentHero";
import type { CinematicProps } from "@/components/CinematicBackground";
import type { ReactNode } from "react";

export function Editorial({
  title,
  intro,
  children,
  environment,
}: {
  title: string;
  intro?: string;
  children?: ReactNode;
  environment?: { label?: string; title: string; image?: string; cinematic?: CinematicProps; compact?: boolean; action?: { href: string; label: string } };
}) {
  return (
    <main className="editorial">
      {environment ? <EnvironmentHero label={environment.label} title={environment.title} intro={intro} image={environment.image} cinematic={environment.cinematic} compact={environment.compact}>{environment.action && <a className="environment-action" href={environment.action.href}>{environment.action.label}</a>}</EnvironmentHero> : <header className="editorial-header">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </header>}
      {children}
    </main>
  );
}

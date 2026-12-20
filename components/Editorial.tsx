import { EnvironmentHero } from "@/components/EnvironmentHero";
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
  environment?: { title: string; image?: string };
}) {
  return (
    <main className="editorial">
      {environment ? <EnvironmentHero title={environment.title} intro={intro} image={environment.image} /> : <header className="editorial-header">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </header>}
      {children}
    </main>
  );
}

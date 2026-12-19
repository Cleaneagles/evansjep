import type { ReactNode } from "react";

export function Editorial({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <main className="editorial">
      <header className="editorial-header">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </header>
      {children}
    </main>
  );
}

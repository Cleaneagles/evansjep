"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

const key = "evans-jep-reading-size";
const sizes = ["standard", "large", "extra"] as const;
type Size = (typeof sizes)[number];

export function ReadingControls({ children }: { children: ReactNode }) {
  const [size, setSize] = useState<Size>("standard");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === "large" || saved === "extra") setSize(saved);
    } catch { /* Reading remains available without storage. */ }
    const update = () => {
      const article = document.getElementById("publication-reading");
      if (!article) return;
      const bounds = article.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - window.innerHeight);
      setProgress(Math.round(Math.max(0, Math.min(1, -bounds.top / distance)) * 100));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <article id="publication-reading" className="reading" data-reading-size={size}>
      <div className="reading-controls">
        <label>Text size <select value={size} onChange={(event) => {
          const next = sizes.find((value) => value === event.target.value) ?? "standard";
          setSize(next);
          try { localStorage.setItem(key, next); } catch { /* Session preference still works. */ }
        }}>
          <option value="standard">Standard</option>
          <option value="large">Large</option>
          <option value="extra">Extra large</option>
        </select></label>
        <label>Reading progress <progress max={100} value={progress} /> {progress}%</label>
      </div>
      {children}
    </article>
  );
}

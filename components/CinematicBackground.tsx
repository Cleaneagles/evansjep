"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motionPreferenceEvent, readMotionPreference } from "@/components/MotionPreference";

export type CinematicScene = { image: string; start: number; end: number };
export type CinematicProps = { source?: string; poster?: string; mobileSource?: string; mobilePoster?: string; scenes?: CinematicScene[]; portraitPoster?: boolean; movingPoster?: boolean };

export function CinematicBackground({ source, poster, mobileSource, mobilePoster, scenes, portraitPoster, movingPoster }: CinematicProps) {
  const [enabled, setEnabled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileViewport = window.matchMedia("(max-width: 50rem)");
    const syncViewport = () => { setMobile(mobileViewport.matches); setFailed(false); setProgress(0); };
    syncViewport();
    mobileViewport.addEventListener("change", syncViewport);
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const sync = () => {
      const allow = !preference.matches && !connection?.saveData && readMotionPreference() !== "off";
      setEnabled(allow);
      if (!allow) setProgress(0);
    };
    sync();
    preference.addEventListener("change", sync);
    window.addEventListener(motionPreferenceEvent, sync);
    window.addEventListener("storage", sync);
    connection?.addEventListener("change", sync);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener(motionPreferenceEvent, sync);
      window.removeEventListener("storage", sync);
      mobileViewport.removeEventListener("change", syncViewport);
      connection?.removeEventListener("change", sync);
    };
  }, []);

  const activeSource = mobile ? mobileSource || source : source;
  const activePoster = mobile ? mobilePoster || poster : poster;

  const portraitVisible = (!enabled || failed || !activeSource)
    ? Boolean(portraitPoster)
    : Boolean(scenes?.some((scene) => progress >= scene.start && progress < scene.end));

  return (
    <div data-portrait={portraitVisible} data-motion={enabled && !failed && (movingPoster || activeSource) ? "on" : "off"} className={`builder-cinematic${portraitPoster ? " cinematic-portrait-poster" : ""}`} aria-hidden="true" inert>
        {poster && <picture>
          {mobilePoster && <source media="(max-width: 50rem)" srcSet={mobilePoster} />}
          <Image className="cinematic-poster" src={poster} alt="" fill sizes="100vw" unoptimized={!portraitPoster || !poster.startsWith("/")} loading="eager" fetchPriority="high" />
        </picture>}
        {activeSource && enabled && !failed && (
          <video key={activeSource} src={activeSource} className="cinematic-video" autoPlay muted loop playsInline
            preload="metadata" poster={activePoster} tabIndex={-1}
            onTimeUpdate={({ currentTarget }) => { if (Number.isFinite(currentTarget.duration) && currentTarget.duration > 0) setProgress(currentTarget.currentTime / currentTarget.duration); }}
            onError={() => setFailed(true)} />
        )}
        {enabled && !failed && scenes?.map((scene) => (
          <div key={scene.image} className={`cinematic-portrait-frame${progress >= scene.start && progress < scene.end ? " cinematic-portrait-visible" : ""}`}>
            <Image src={scene.image} alt="" fill sizes="(max-width: 50rem) 100vw, 65vw" loading="lazy" />
          </div>
        ))}
    </div>
  );
}

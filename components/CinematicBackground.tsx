"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type CinematicScene = { image: string; start: number; end: number };
export type CinematicProps = { source?: string; poster?: string; mobileSource?: string; mobilePoster?: string; scenes?: CinematicScene[]; portraitPoster?: boolean };

export function CinematicBackground({ source, poster, mobileSource, mobilePoster, scenes, portraitPoster }: CinematicProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pausedByVisitor, setPausedByVisitor] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileViewport = window.matchMedia("(max-width: 50rem)");
    const syncViewport = () => { setMobile(mobileViewport.matches); setFailed(false); setPlaying(false); setProgress(0); };
    syncViewport();
    mobileViewport.addEventListener("change", syncViewport);
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const sync = () => {
      const allow = !preference.matches && !connection?.saveData;
      setEnabled(allow);
      if (!allow) setPlaying(false);
    };
    sync();
    preference.addEventListener("change", sync);
    connection?.addEventListener("change", sync);
    return () => {
      preference.removeEventListener("change", sync);
      mobileViewport.removeEventListener("change", syncViewport);
      connection?.removeEventListener("change", sync);
    };
  }, []);

  const activeSource = mobile ? mobileSource || source : source;
  const activePoster = mobile ? mobilePoster || poster : poster;

  return (
    <>
      <div className={`builder-cinematic${portraitPoster ? " cinematic-portrait-poster" : ""}`} aria-hidden="true" inert>
        {poster && <picture>
          {mobilePoster && <source media="(max-width: 50rem)" srcSet={mobilePoster} />}
          <Image className="cinematic-poster" src={poster} alt="" fill sizes="100vw" unoptimized={!portraitPoster || !poster.startsWith("/")} loading="eager" fetchPriority="high" />
        </picture>}
        {activeSource && enabled && !failed && (
          <video key={activeSource} ref={video} src={activeSource} className="cinematic-video" autoPlay={!pausedByVisitor} muted loop playsInline
            preload="metadata" poster={activePoster} tabIndex={-1}
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onTimeUpdate={({ currentTarget }) => { if (Number.isFinite(currentTarget.duration) && currentTarget.duration > 0) setProgress(currentTarget.currentTime / currentTarget.duration); }}
            onError={() => { setFailed(true); setPlaying(false); }} />
        )}
        {enabled && !failed && scenes?.map((scene) => (
          <div key={scene.image} className={`cinematic-portrait-frame${progress >= scene.start && progress < scene.end ? " cinematic-portrait-visible" : ""}`}>
            <Image src={scene.image} alt="" fill sizes="(max-width: 50rem) 100vw, 65vw" loading="lazy" />
          </div>
        ))}
      </div>
      {activeSource && enabled && !failed && (
        <button type="button" className="cinematic-toggle cinematic-toggle-quiet" aria-label={playing ? "Pause background motion" : "Play background motion"} onClick={() => {
          const element = video.current;
          if (!element) return;
          if (element.paused) {
            setPausedByVisitor(false);
            void element.play().catch(() => setPlaying(false));
          } else {
            setPausedByVisitor(true);
            element.pause();
          }
        }}><span aria-hidden="true">{playing ? "Ⅱ" : "▷"}</span></button>
      )}
    </>
  );
}

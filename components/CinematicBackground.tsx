"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function CinematicBackground({ source, poster }: { source?: string; poster?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pausedByVisitor, setPausedByVisitor] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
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
      connection?.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <div className="builder-cinematic" aria-hidden="true" inert>
        {poster && <Image className="cinematic-poster" src={poster} alt="" fill sizes="100vw" unoptimized priority />}
        {source && enabled && !failed && (
          <video ref={video} src={source} className="cinematic-video" autoPlay={!pausedByVisitor} muted loop playsInline
            preload="metadata" poster={poster} tabIndex={-1}
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onError={() => { setFailed(true); setPlaying(false); }} />
        )}
      </div>
      {source && enabled && !failed && (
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

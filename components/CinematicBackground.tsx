"use client";

import { useEffect, useRef, useState } from "react";

export function CinematicBackground({ source, poster }: { source?: string; poster?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <div className="builder-cinematic" aria-hidden="true">
        {poster && <img className="cinematic-poster" src={poster} alt="" />}
        {source && enabled && !failed && (
          <video ref={video} className="cinematic-video" autoPlay muted loop playsInline
            preload="auto" poster={poster} aria-hidden="true"
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onError={() => { setFailed(true); setPlaying(false); }}>
            <source src={source} type="video/mp4" />
          </video>
        )}
      </div>
      {source && enabled && !failed && (
        <button type="button" className="cinematic-toggle" onClick={() => {
          const element = video.current;
          if (!element) return;
          if (element.paused) void element.play().catch(() => setPlaying(false));
          else element.pause();
        }}>{playing ? "Pause background" : "Play background"}</button>
      )}
    </>
  );
}

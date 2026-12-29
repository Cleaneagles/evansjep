"use client";
import { useEffect, useState } from "react";
import { ArchitecturePicture } from "@/components/ArchitecturePicture";
import { motionPreferenceEvent, readMotionPreference } from "@/components/MotionPreference";

type Props = { source?: string; poster?: string; mobileSource?: string; mobilePoster?: string };
/** Existing architectural video retained; motion control lives in site preferences, not the hero. */
export function CinematicBackground({ source, poster, mobileSource, mobilePoster }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const viewport = window.matchMedia("(max-width: 50rem)");
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const syncViewport = () => { setMobile(viewport.matches); setFailed(false); };
    const syncMotion = () => setEnabled(!reduce.matches && !connection?.saveData && readMotionPreference() !== "off");
    syncViewport(); syncMotion();
    viewport.addEventListener("change", syncViewport);
    reduce.addEventListener("change", syncMotion);
    window.addEventListener(motionPreferenceEvent, syncMotion);
    window.addEventListener("storage", syncMotion);
    connection?.addEventListener("change", syncMotion);
    return () => { viewport.removeEventListener("change", syncViewport); reduce.removeEventListener("change", syncMotion); window.removeEventListener(motionPreferenceEvent, syncMotion); window.removeEventListener("storage", syncMotion); connection?.removeEventListener("change", syncMotion); };
  }, []);
  const active = mobile ? mobileSource || source : source;
  const activePoster = mobile ? mobilePoster || poster : poster;
  return <div className="builder-cinematic" aria-hidden="true" inert>
    <ArchitecturePicture asset="hero" className="cinematic-poster" priority />
    {active && enabled && !failed && <video key={active} src={active} className="cinematic-video" autoPlay muted loop playsInline preload="metadata" poster={activePoster} tabIndex={-1} onError={() => setFailed(true)} />}
  </div>;
}

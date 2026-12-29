"use client";
import { useSyncExternalStore } from "react";
type MotionSetting = "system" | "off";
const key = "evans-jep-background-motion";
export const motionPreferenceEvent = "evans-jep-motion-change";
let memory: MotionSetting = "system";
export function readMotionPreference(): MotionSetting {
  try { const stored = localStorage.getItem(key); return stored === "off" || stored === "system" ? stored : memory; }
  catch { return memory; }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(motionPreferenceEvent, notify);
  return () => { window.removeEventListener("storage", notify); window.removeEventListener(motionPreferenceEvent, notify); };
}
export function MotionPreferenceControl() {
  const value = useSyncExternalStore(subscribe, readMotionPreference, () => "system");
  return <label className="appearance-control"><span>Background motion</span><select aria-label="Background motion" value={value} onChange={event => {
    memory = event.target.value === "off" ? "off" : "system";
    try { localStorage.setItem(key, memory); } catch { /* session-only setting */ }
    window.dispatchEvent(new Event(motionPreferenceEvent));
  }}><option value="system">System</option><option value="off">Off</option></select></label>;
}

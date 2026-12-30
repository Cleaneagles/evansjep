"use client";

import { useSyncExternalStore } from "react";

type MotionPreference = "system" | "off";
const storageKey = "evans-jep-background-motion";
export const motionPreferenceEvent = "evans-jep-motion-change";
let memoryPreference: MotionPreference = "system";
export function readMotionPreference(): MotionPreference {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored === "off" || stored === "system" ? stored : memoryPreference;
  }
  catch { return memoryPreference; }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(motionPreferenceEvent, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(motionPreferenceEvent, notify);
  };
}
export function MotionPreferenceControl() {
  const value = useSyncExternalStore(subscribe, readMotionPreference, () => "system");
  return (
    <label className="appearance-control">
      <span>Background motion</span>
      <select aria-label="Background motion" value={value} onChange={(event) => {
        memoryPreference = event.target.value === "off" ? "off" : "system";
        try { localStorage.setItem(storageKey, memoryPreference); } catch { /* Session-only preference. */ }
        window.dispatchEvent(new Event(motionPreferenceEvent));
      }}>
        <option value="system">System</option>
        <option value="off">Off</option>
      </select>
    </label>
  );
}

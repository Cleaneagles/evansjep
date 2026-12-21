"use client";

import { useSyncExternalStore } from "react";

type Appearance = "system" | "light" | "dark";
const key = "evans-jep-appearance";
const eventName = "evans-jep-appearance-change";
function read(): Appearance {
  try {
    const value = localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : "system";
  } catch { return "system"; }
}
function apply(value: Appearance) {
  document.documentElement.dataset.appearance = value;
}
function subscribe(notify: () => void) {
  const update = () => { apply(read()); notify(); };
  update();
  window.addEventListener("storage", update);
  window.addEventListener(eventName, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(eventName, update);
  };
}
export function AppearanceControl() {
  const value = useSyncExternalStore(subscribe, read, () => "system");
  return (
    <label className="appearance-control">
      <span>Appearance</span>
      <select aria-label="Appearance" value={value} onChange={(event) => {
        const next = event.target.value as Appearance;
        try { localStorage.setItem(key, next); } catch { return; }
        apply(next);
        window.dispatchEvent(new Event(eventName));
      }}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}

"use client";

import { motionPreferenceEvent, readMotionPreference } from "@/components/MotionPreference";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const targets = [
  "main h2",
  "main h3",
  "main .home-section-intro",
  "main .home-reading-list > li",
  "main .editorial-list > li",
  "main [class*='directory'] > li",
  "main .biography-portrait",
  "main .home-founder-image",
  "main .chapter-visual",
  "main .biography-chapter-background",
].join(", ");

/** Settle newly encountered content once; never hide unobserved content. */
export function SiteMotion() {
  const pathname = usePathname();
  return <ScrollSettle key={pathname} />;
}

function ScrollSettle() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const motionDisabled = () => preference.matches || readMotionPreference() === "off" || Boolean(connection?.saveData);
    let observer: IntersectionObserver | undefined;
    let frame = 0;
    const tracked = new Set<HTMLElement>();

    function reset() {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      for (const element of tracked) {
        delete element.dataset.ejReveal;
      }
      tracked.clear();
      delete document.documentElement.dataset.ejMotion;
    }

    function observe() {
      reset();
      if (motionDisabled()) return;
      document.documentElement.dataset.ejMotion = "on";
      if (!("IntersectionObserver" in window)) return;

      frame = requestAnimationFrame(() => {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const element = entry.target as HTMLElement;
              observer?.unobserve(element);
              if (motionDisabled() || element.contains(document.activeElement)) continue;
              element.dataset.ejReveal = "entered";
            }
          },
          { rootMargin: "0px 0px -7% 0px" },
        );

        for (const element of document.querySelectorAll<HTMLElement>(targets)) {
          if (element.closest(".builder-hero, .environment-hero, form")) continue;
          if (element.parentElement?.closest(targets)) continue;
          // Initial viewport and previously read content should remain completely still.
          if (element.getBoundingClientRect().top < window.innerHeight) continue;
          element.dataset.ejReveal = "pending";
          tracked.add(element);
          observer.observe(element);
        }
      });
    }

    observe();
    preference.addEventListener("change", observe);
    window.addEventListener(motionPreferenceEvent, observe);
    window.addEventListener("storage", observe);
    connection?.addEventListener("change", observe);
    return () => {
      reset();
      preference.removeEventListener("change", observe);
      window.removeEventListener(motionPreferenceEvent, observe);
      window.removeEventListener("storage", observe);
      connection?.removeEventListener("change", observe);
    };
  }, []);

  return null;
}

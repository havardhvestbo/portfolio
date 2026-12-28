"use client";

import { useEffect, useState, type RefObject } from "react";

/** Height, from the top of the window, at which a section counts as reached. */
const READING_LINE = 0.35;

/**
 * Follows the page along the header's line: moves the marker between stops as the sections they
 * link to scroll by, and reports which stop was passed last and what the header is on top of.
 */
export function useLinePosition(
  stripRef: RefObject<HTMLElement | null>,
  markerRef: RefObject<HTMLElement | null>,
  headerRef: RefObject<HTMLElement | null>,
  pathname: string,
) {
  const [currentStop, setCurrentStop] = useState<string | null>(null);

  useEffect(() => {
    let request = 0;

    const update = () => {
      request = 0;
      const header = headerRef.current;
      if (header) {
        const middle = header.offsetHeight / 2;
        const beneath = [...document.querySelectorAll<HTMLElement>("[data-surface]")].filter((element) => {
          if (element === header) return false;
          const { top, bottom } = element.getBoundingClientRect();
          return top <= middle && bottom > middle;
        });
        header.dataset.surface = beneath[beneath.length - 1]?.dataset.surface ?? "paper";
      }

      const strip = stripRef.current;
      const marker = markerRef.current;
      if (!strip || !marker) return;

      const furthest = document.documentElement.scrollHeight - window.innerHeight;
      const stops = [...strip.querySelectorAll<HTMLAnchorElement>("a[data-anchor]")].flatMap((link) => {
        const section = document.getElementById(link.dataset.anchor ?? "");
        if (!section) return [];
        const top = section.getBoundingClientRect().top + window.scrollY - window.innerHeight * READING_LINE;
        return [{ id: section.id, at: Math.min(furthest, Math.max(1, top)), x: link.offsetLeft + link.offsetWidth / 2 }];
      });
      stops.sort((a, b) => a.at - b.at);

      marker.style.visibility = stops.length > 1 ? "visible" : "hidden";
      let from = { at: 0, x: 0 };
      let passed: string | null = null;
      for (const stop of stops) {
        if (window.scrollY < stop.at) {
          const along = (window.scrollY - from.at) / Math.max(1, stop.at - from.at);
          from = { at: 0, x: from.x + (stop.x - from.x) * Math.max(0, along) };
          break;
        }
        from = stop;
        passed = stop.id;
      }
      marker.style.transform = `translateX(${from.x.toFixed(1)}px)`;
      setCurrentStop(stops.length > 1 ? passed : null);
    };

    const schedule = () => {
      request ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headerRef, markerRef, pathname, stripRef]);

  return currentStop;
}

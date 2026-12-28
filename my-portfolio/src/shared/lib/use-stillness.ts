"use client";

import { useSyncExternalStore } from "react";

const query = () => window.matchMedia?.("(prefers-reduced-motion: reduce)");

function subscribe(onChange: () => void) {
  const media = query();
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}

/**
 * Whether the visitor asked for less motion. Unlike Framer Motion's own hook it starts out false,
 * as it does on the server, so the first render in the browser matches the HTML that was sent.
 */
export const useStillness = () =>
  useSyncExternalStore(
    subscribe,
    () => query()?.matches ?? false,
    () => false,
  );

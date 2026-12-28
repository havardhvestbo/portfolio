"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};

/** The theme is only known in the browser, so `isNight` stays undefined until then. */
export function useDayNight() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const isNight = mounted ? resolvedTheme === "dark" : undefined;
  const toggle = useCallback(() => setTheme(isNight ? "light" : "dark"), [isNight, setTheme]);

  return { isNight, toggle, label: isNight ? "Switch to day" : "Switch to night" };
}

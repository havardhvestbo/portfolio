"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useDayNight } from "@/features/theme-toggle/model/use-day-night";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  const { toggle, label } = useDayNight();

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={styles.porthole}>
      <span className={styles.sun} />
      <span className={styles.moon} />
      <span className={styles.hill} />
    </button>
  );
}

const CHOICES = [
  { value: "light", label: "Day" },
  { value: "dark", label: "Night" },
  { value: "system", label: "Auto" },
] as const;

const subscribe = () => () => {};

export function ThemeChoice() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <fieldset className={styles.choices}>
      <legend className="sr-only">Time of day</legend>
      {CHOICES.map(({ value, label }) => (
        <label key={value} className={styles.choice}>
          <input type="radio" name="time-of-day" checked={mounted && (theme ?? "system") === value} onChange={() => setTheme(value)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

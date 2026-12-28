"use client";

import { useMemo, useState } from "react";
import type { Skill, SkillCategory, SkillLevel } from "@/entities/portfolio/model/portfolio";
import { SplitFlapBoard } from "@/shared/ui/SplitFlapBoard";
import styles from "./ToolsSection.module.css";

const LINES: { category: SkillCategory; label: string }[] = [
  { category: "frontend", label: "Frontend" },
  { category: "backend", label: "Backend" },
  { category: "database", label: "Databases" },
  { category: "languages", label: "Languages" },
  { category: "tools", label: "Tools" },
];

const LEVELS: SkillLevel[] = ["beginner", "intermediate", "advanced", "expert"];
const NAME = 14;
const LEVEL = 12;
const NARROW_LEVEL = 4;

/** Four steps, filled up to the level. */
const steps = (level?: SkillLevel) => (level ? "●".repeat(LEVELS.indexOf(level) + 1).padEnd(LEVELS.length, "○") : "");

export function ToolsSection({ skills }: { skills: Skill[] }) {
  const lines = LINES.filter(({ category }) => skills.some((skill) => skill.category === category));
  const [current, setCurrent] = useState(lines[0]?.category);
  const boardRows = Math.max(...lines.map(({ category }) => skills.filter((skill) => skill.category === category).length));

  const { shown, wide, narrow } = useMemo(() => {
    const onLine = skills.filter((skill) => skill.category === current);
    const blank = Array.from({ length: Math.max(0, boardRows - onLine.length) }, () => "");
    return {
      shown: onLine,
      wide: [...onLine.map(({ name, level }) => `${name.slice(0, NAME).padEnd(NAME + 1)}${level ?? ""}`), ...blank],
      narrow: [...onLine.map(({ name, level }) => `${name.slice(0, NAME).padEnd(NAME)}${steps(level)}`), ...blank],
    };
  }, [boardRows, current, skills]);

  if (!lines.length) return null;

  return (
    <section data-surface="platform" className={styles.tools}>
      <div className={`wrap ${styles.layout}`}>
        <div>
          <h2 className="display display-xl">What I work with</h2>
          <fieldset className={styles.lines}>
            <legend className="sr-only">Show</legend>
            {lines.map(({ category, label }) => (
              <label key={category}>
                <input type="radio" name="skill-line" value={category} checked={category === current} onChange={() => setCurrent(category)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className={styles.casing}>
          <SplitFlapBoard rows={wide} columns={NAME + 1 + LEVEL} accentFrom={NAME} className={styles.wide} />
          <SplitFlapBoard rows={narrow} columns={NAME + NARROW_LEVEL} accentFrom={NAME} className={styles.narrow} />
          <ul aria-live="polite" className="sr-only">
            {shown.map(({ name, level }) => (
              <li key={name}>
                {name}
                {level ? `, ${level}` : ""}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

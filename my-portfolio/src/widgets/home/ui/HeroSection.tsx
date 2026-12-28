"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { PersonalInfo } from "@/entities/portfolio/model/portfolio";
import { useDayNight } from "@/features/theme-toggle/model/use-day-night";
import { shortName } from "@/shared/lib/short-name";
import { useStillness } from "@/shared/lib/use-stillness";
import { Landscape } from "@/shared/ui/Landscape";
import styles from "./HeroSection.module.css";

const RINGED: Record<string, string> = { å: "a", Å: "A" };

export function HeroSection({ personalInfo }: { personalInfo: PersonalInfo }) {
  const { toggle, label } = useDayNight();
  const still = useStillness();
  const { scrollY } = useScroll();
  const sink = useTransform(scrollY, (scrolled) => (still ? 0 : scrolled * 0.42));

  const slotRef = useRef<HTMLSpanElement>(null);
  const sunRef = useRef<HTMLSpanElement>(null);
  const moonRef = useRef<HTMLSpanElement>(null);
  const switchRef = useRef<HTMLButtonElement>(null);

  const words = shortName(personalInfo.name);
  const ringIndex = [...words.join("")].findIndex((letter) => letter in RINGED);
  const statusLabel = personalInfo.status ?? personalInfo.availabilityLabel;

  // The button lives outside the heading, so keep it on top of the ring it switches.
  useEffect(() => {
    const slot = slotRef.current;
    const button = switchRef.current;
    const stage = button?.offsetParent;
    if (!slot || !button || !stage) return;

    const place = () => {
      const size = parseFloat(getComputedStyle(slot).fontSize);
      const letter = slot.offsetParent as HTMLElement | null;
      const name = slot.closest("h1");
      if (!letter || !name) return;
      const letterBox = letter.getBoundingClientRect();
      const stageBox = stage.getBoundingClientRect();
      const baseline = name.offsetTop + letter.offsetTop + slot.offsetTop;
      button.style.left = `${letterBox.left - stageBox.left + slot.offsetLeft - size * 0.15}px`;
      button.style.top = `${baseline - size * 0.655}px`;
      button.style.width = button.style.height = `${Math.max(48, size * 0.26)}px`;
    };

    place();
    document.fonts?.ready.then(place);
    const observer = new ResizeObserver(place);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="top" className={styles.hero} data-surface="sky">
      <Landscape className={styles.stage} sunRef={sunRef} moonRef={moonRef}>
        <motion.h1 className={styles.name} style={{ y: sink }}>
          <span className="sr-only">{personalInfo.name}</span>
          <span aria-hidden="true" className={styles.letters}>
            {words.map((word, wordIndex) => {
              const offset = words.slice(0, wordIndex).join("").length;
              return (
                <span key={word} className={styles.word}>
                  {[...word].map((letter, index) => (
                    <span key={index} className={letter === "ø" ? `${styles.letter} ${styles.slashed}` : styles.letter} style={{ "--i": offset + index } as CSSProperties}>
                      {offset + index === ringIndex ? RINGED[letter] : letter}
                      {offset + index === ringIndex && (
                        <span ref={slotRef} className={styles.slot}>
                          <span className={styles.sunrise}>
                            <span ref={sunRef} className={styles.sun} />
                            <span ref={moonRef} className={styles.moon} />
                          </span>
                        </span>
                      )}
                    </span>
                  ))}
                </span>
              );
            })}
          </span>
        </motion.h1>
        {ringIndex >= 0 && <button ref={switchRef} type="button" onClick={toggle} aria-label={label} title={label} className={styles.sunSwitch} />}
      </Landscape>

      <div data-surface="ground" className={styles.intro}>
        <p className={styles.lead}>{personalInfo.title}</p>
        <div className={styles.aside}>
          <p className={styles.status}>
            <strong>{statusLabel}</strong>
            {personalInfo.location}
          </p>
          <a href="#projects" className="button button-sun">
            See my work
          </a>
        </div>
      </div>
    </section>
  );
}

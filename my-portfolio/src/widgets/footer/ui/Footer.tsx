"use client";

import type { PersonalInfo } from "@/entities/portfolio/model/portfolio";
import { paintOsloFar, paintOsloNear } from "@/shared/lib/landscape/oslo";
import { Landscape, type ScenePainter } from "@/shared/ui/Landscape";
import styles from "./Footer.module.css";
import { Ticket } from "./Ticket";

const OSLO: ScenePainter = { far: paintOsloFar, near: paintOsloNear };

/** Every page ends here: the train pulls in to Oslo, and there is a way to get in touch. */
export function Footer({ personalInfo }: { personalInfo: PersonalInfo | null }) {
  return (
    <footer id="contact" data-surface="dusk" className={styles.arrival}>
      <Landscape className={styles.stage} painter={OSLO} cruise={0} berth={0.8} arrive="scroll">
        {personalInfo && (
          <div className={styles.message}>
            <h2 className="display">Let’s talk</h2>
            <div className={styles.ways}>
              <p>Questions, ideas or just a hello are all welcome.</p>
              <Ticket email={personalInfo.email} />
              <div className={styles.socials}>
                {Object.entries(personalInfo.social).map(([key, { url, label }]) => (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </Landscape>
      <div className={styles.end}>
        <span>
          © {new Date().getFullYear()} {personalInfo?.name ?? "Håvard Hetland Vestbø"}
        </span>
        <a href="#main-content" className="rail-link">
          Back to the start
        </a>
      </div>
    </footer>
  );
}

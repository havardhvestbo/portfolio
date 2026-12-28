import Link from "next/link";
import type { PersonalInfo } from "@/entities/portfolio/model/portfolio";
import { LitText } from "@/shared/ui/LitText";
import { ProfileFrame } from "@/shared/ui/ProfileFrame";
import styles from "./AboutSection.module.css";

export function AboutSection({ personalInfo }: { personalInfo: PersonalInfo }) {
  return (
    <section id="about" data-surface="paper" className={styles.about}>
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.seat}>
          <ProfileFrame image={personalInfo.image} imageAlt={personalInfo.imageAlt} fallbackName={personalInfo.name} />
        </div>
        <div>
          <h2 className="display display-lg">
            <LitText text={personalInfo.description} />
          </h2>
          <div className={styles.story}>
            {personalInfo.aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Link href="/about" className="rail-link">
              More about me
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

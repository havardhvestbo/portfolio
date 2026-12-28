import type { Metadata } from "next";
import { getExperiences, getPersonalInfo, loadPortfolioData } from "@/entities/portfolio/api/portfolio-api";
import { formatPeriod } from "@/entities/portfolio/lib/period";
import { ProfileFrame } from "@/shared/ui/ProfileFrame";
import { Unavailable } from "@/shared/ui/Unavailable";
import styles from "@/widgets/about/ui/AboutPage.module.css";
import { ValuesLine } from "@/widgets/about/ui/ValuesLine";

export const metadata: Metadata = {
  title: "About",
  description: "From Varhaug to NTNU to Bouvet: Håvard Vestbø’s background, how he likes to work, and the jobs he has had outside software.",
};

export default async function AboutPage() {
  const [personalInfo, experiences] = await Promise.all([
    loadPortfolioData("about page data", () => getPersonalInfo(), null),
    loadPortfolioData("about page experience", () => getExperiences(), []),
  ]);

  if (!personalInfo) return <Unavailable title="About" />;

  // Software jobs list the technologies they used.
  const outsideSoftware = experiences.filter((job) => job.type === "work" && !job.technologies?.length && !job.period.includes("Present"));

  return (
    <>
      <section data-surface="paper" className={styles.intro}>
        <div className={`wrap ${styles.introLayout}`}>
          <div>
            <h1 className="display display-xl">Curious by nature, developer by craft</h1>
            <div className={styles.story}>
              {personalInfo.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className={styles.seat}>
            <ProfileFrame image={personalInfo.image} imageAlt={personalInfo.imageAlt} fallbackName={personalInfo.name} eager />
          </div>
        </div>
      </section>

      <section data-surface="ground" className={styles.values}>
        <div className="wrap">
          <h2 className="display display-xl">How I like to work</h2>
          <ValuesLine />
        </div>
      </section>

      {outsideSoftware.length > 0 && (
        <section data-surface="paper" className={styles.other}>
          <div className={`wrap ${styles.otherLayout}`}>
            <h2 className="display display-xl">Outside software</h2>
            <ul className={styles.jobs}>
              {outsideSoftware.map((job) => (
                <li key={job.id}>
                  <strong className="display display-sm">{job.title}</strong>
                  <span>{formatPeriod(job.period)}</span>
                  <span>{job.company}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

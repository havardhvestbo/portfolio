import type { Metadata } from "next";
import { getPortfolioSnapshot, loadPortfolioData } from "@/entities/portfolio/api/portfolio-api";
import { formatPeriod, parsePeriod } from "@/entities/portfolio/lib/period";
import { Unavailable } from "@/shared/ui/Unavailable";
import styles from "@/widgets/cv/ui/CvPage.module.css";
import { PrintButton } from "@/widgets/cv/ui/PrintButton";
import { TravelledLine } from "@/widgets/cv/ui/TravelledLine";

export const metadata: Metadata = {
  title: "CV",
  description: "Håvard Vestbø’s experience, two NTNU degrees and the skills behind his full-stack work.",
};

const SKILL_GROUPS = { frontend: "Frontend", backend: "Backend", database: "Databases", languages: "Languages", tools: "Tools" } as const;

type StopProps = {
  period: string;
  title: string;
  where: (string | undefined)[];
  description?: string;
  technologies?: string[];
  note?: string;
};

function Stop({ period, title, where, description, technologies, note }: StopProps) {
  const ongoing = parsePeriod(period)?.end === undefined;

  return (
    <li className={ongoing ? `${styles.stop} ${styles.now}` : styles.stop}>
      <p className={styles.period}>{formatPeriod(period)}</p>
      <div>
        <h3 className="display display-sm">{title}</h3>
        <p className={styles.where}>{where.filter(Boolean).join(", ")}</p>
        {description ? <p className={styles.what}>{description}</p> : null}
        {technologies?.length ? <p className={styles.with}>{technologies.join(", ")}</p> : null}
        {note ? <p className={styles.with}>{note}</p> : null}
      </div>
    </li>
  );
}

export default async function CVPage() {
  const snapshot = await loadPortfolioData("CV data", () => getPortfolioSnapshot(), null);

  if (!snapshot) return <Unavailable title="CV" />;

  const { personalInfo, experiences, education, skills } = snapshot;

  return (
    <div data-surface="paper">
      <div className="wrap">
        <div className="page-head">
          <h1 className="display page-title">CV</h1>
          <div className={styles.headline}>
            <p className="prose-lead">
              {personalInfo.name}
              <br />
              {personalInfo.status ?? personalInfo.availabilityLabel}, {personalInfo.location}
              <br />
              <a href={`mailto:${personalInfo.email}`} className="underline underline-offset-4">
                {personalInfo.email}
              </a>
            </p>
            <PrintButton />
          </div>
        </div>

        <section className={styles.part}>
          <h2 className="display display-lg">Experience</h2>
          <ol className={styles.stops}>
            <TravelledLine />
            {experiences.map((job) => (
              <Stop key={job.id} period={job.period} title={job.title} where={[job.company, job.location]} description={job.description} technologies={job.technologies} />
            ))}
          </ol>
        </section>

        <section className={styles.part}>
          <h2 className="display display-lg">Education</h2>
          <ol className={styles.stops}>
            <TravelledLine />
            {education.map((study) => (
              <Stop
                key={study.id}
                period={study.period}
                title={study.degree}
                where={[study.institution, study.location]}
                description={study.description}
                note={study.gpa ? `GPA ${study.gpa}` : undefined}
              />
            ))}
          </ol>
        </section>

        <section className={styles.part}>
          <h2 className="display display-lg">Skills</h2>
          <div className={styles.skills}>
            {Object.entries(SKILL_GROUPS).map(([category, label]) => {
              const group = skills.filter((skill) => skill.category === category);
              return group.length ? (
                <div key={category}>
                  <h3 className="display display-sm">{label}</h3>
                  <ul>
                    {group.map((skill) => (
                      <li key={skill.name}>
                        {skill.name}
                        <span>{skill.level}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

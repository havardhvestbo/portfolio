import type { Metadata } from "next";
import { getProjects, loadPortfolioData } from "@/entities/portfolio/api/portfolio-api";
import { ProjectWindow } from "@/entities/project/ui/ProjectWindow";
import { Unavailable } from "@/shared/ui/Unavailable";
import styles from "@/widgets/projects/ui/ProjectList.module.css";

export const metadata: Metadata = {
  title: "Projects",
  description: "Frontend, full-stack, mobile and game projects by Håvard Vestbø, from client work at Bouvet to his NTNU thesis.",
};

export default async function ProjectsPage() {
  const projects = await loadPortfolioData("projects page data", () => getProjects(), []);

  if (projects.length === 0) return <Unavailable title="Projects" />;

  return (
    <div data-surface="paper">
      <div className="wrap">
        <div className="page-head">
          <h1 className="display page-title">Projects</h1>
          <p className="prose-lead">From client work at Bouvet to my NTNU thesis, a mobile app, a webshop and a game. Each drawing is a sketch of the idea, and you can play with all of them.</p>
        </div>
        <ol className={styles.list}>
          {projects.map((project) => (
            <li key={project.id} id={project.id} className={styles.project}>
              <ProjectWindow projectId={project.id} className={styles.window} />
              <div className={styles.details}>
                {project.year ? <p className={`display ${styles.year}`}>{project.year}</p> : null}
                <h2 className="display display-lg">{project.title}</h2>
                <p>{project.description}</p>
                {project.technologies?.length ? (
                  <ul aria-label="Technologies" className="capsules">
                    {project.technologies.map((technology) => (
                      <li key={technology}>{technology}</li>
                    ))}
                  </ul>
                ) : null}
                <div className={styles.links}>
                  {Object.entries(project.links ?? {}).map(([label, url]) =>
                    url ? (
                      <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="rail-link">
                        {label}
                      </a>
                    ) : null,
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

"use client";

import { useRef, type CSSProperties, type FocusEvent } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, type MotionStyle } from "framer-motion";
import type { Project } from "@/entities/portfolio/model/portfolio";
import { ProjectWindow } from "@/entities/project/ui/ProjectWindow";
import styles from "./WorkSection.module.css";

const TECHNOLOGIES_SHOWN = 5;

function TrainEnd({ tail = false }: { tail?: boolean }) {
  return (
    <div aria-hidden="true" className={tail ? `${styles.end} ${styles.tail}` : styles.end}>
      <span className={styles.shell} />
      <svg viewBox="0 0 320 700" preserveAspectRatio="none">
        <path fill="#0c2329" d="M286 58c-92 0-152 76-184 204-5 20-9 42-12 60-3 16 6 26 22 26h174Z" />
        <path fill="#fff" fillOpacity=".16" d="m214 87-92 246h26l92-261c-9 4-18 8-26 15Zm44-22-96 268h12l98-274Z" />
      </svg>
      <span className={styles.lamp} />
    </div>
  );
}

function ProjectCar({ project }: { project: Project }) {
  const technologies = project.technologies ?? [];
  const more = technologies.length - TECHNOLOGIES_SHOWN;
  const links = Object.entries(project.links ?? {}).filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <article className={project.featured ? `${styles.car} ${styles.wide}` : styles.car}>
      <span aria-hidden="true" className={styles.wheels} />
      <ProjectWindow projectId={project.id} className={styles.pane} />
      <div className={styles.label}>
        <h3 className="display display-md">
          <Link href={`/projects#${project.id}`}>{project.title}</Link>
        </h3>
        <p className={styles.about}>{project.description}</p>
        <div className={styles.facts}>
          {project.year ? <strong>{project.year}</strong> : null}
          {technologies.slice(0, TECHNOLOGIES_SHOWN).join(", ")}
          {more > 0 ? ` and ${more} more` : null}
          {links.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="ml-3 capitalize">
              {label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

export function WorkSection({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trainRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  // A little inertia, so the train feels like it weighs something.
  const along = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.5 });

  const cars = [...projects.filter((project) => project.featured), ...projects.filter((project) => !project.featured)];
  const wideCars = projects.filter((project) => project.featured).length;

  // A transform moves the train, so the browser cannot scroll a focused car into view by itself.
  const bringIntoView = (event: FocusEvent<HTMLDivElement>) => {
    const section = sectionRef.current;
    const train = trainRef.current;
    const car = event.target.closest("article");
    if (!section || !train || !car || !event.target.matches(":focus-visible")) return;
    const runway = section.offsetHeight - window.innerHeight;
    if (runway < window.innerHeight / 2) return;
    const berth = window.innerWidth * 0.74;
    const travel = train.offsetWidth + berth - window.innerWidth;
    const centred = (berth + car.offsetLeft - (window.innerWidth - car.offsetWidth) / 2) / travel;
    window.scrollTo({ top: section.offsetTop + Math.min(1, Math.max(0, centred)) * runway });
  };

  if (projects.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="projects"
      data-surface="ground"
      className={styles.work}
      style={{ "--wide-cars": wideCars, "--narrow-cars": cars.length - wideCars } as CSSProperties}
    >
      <div className={styles.stage}>
        <div className={styles.platform}>
          <h2 className="display display-xl">Things I’ve built</h2>
          <p>Every window holds a small working sketch of the idea behind a project. They’re drawings, not screenshots, and they all respond to you.</p>
          <Link href="/projects" className="rail-link">
            All projects in detail
          </Link>
        </div>

        <div className={styles.line}>
          <motion.div ref={trainRef} onFocus={bringIntoView} className={styles.train} style={{ "--along": along } as unknown as MotionStyle}>
            <TrainEnd />
            {cars.map((project) => (
              <ProjectCar key={project.id} project={project} />
            ))}
            <TrainEnd tail />
          </motion.div>
        </div>
        <div aria-hidden="true" className={styles.rail} />
      </div>
    </section>
  );
}

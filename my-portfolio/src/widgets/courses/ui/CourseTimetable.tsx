"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Course } from "@/entities/portfolio/model/portfolio";
import { bySemester } from "@/widgets/courses/lib/courses";
import styles from "./CourseTimetable.module.css";

const EVERYTHING = "all";
const DEGREES: Record<string, string> = { bachelor: "Bachelor’s", master: "Master’s" };

const capitalised = (text: string) => text[0].toUpperCase() + text.slice(1);

type FilterProps = {
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
};

function Filter({ name, options, value, onChange }: FilterProps) {
  return (
    <fieldset className={styles.filter}>
      <legend className="sr-only">{name}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function CourseTimetable({ courses }: { courses: Course[] }) {
  const [degree, setDegree] = useState(EVERYTHING);
  const [subject, setSubject] = useState(EVERYTHING);

  const degrees = [...new Set(courses.map((course) => course.level))];
  const subjects = [...new Set(courses.map((course) => course.category))].sort((a, b) => Number(a === "other") - Number(b === "other"));
  const shown = courses.filter((course) => (degree === EVERYTHING || course.level === degree) && (subject === EVERYTHING || course.category === subject));

  return (
    <>
      <div className={styles.filters}>
        <Filter
          name="Degree"
          value={degree}
          onChange={setDegree}
          options={[{ value: EVERYTHING, label: "Both degrees" }, ...degrees.map((value) => ({ value, label: DEGREES[value] ?? capitalised(value) }))]}
        />
        <Filter
          name="Subject"
          value={subject}
          onChange={setSubject}
          options={[{ value: EVERYTHING, label: "Every subject" }, ...subjects.map((value) => ({ value, label: capitalised(value) }))]}
        />
      </div>
      <p role="status" className="sr-only">
        {shown.length} {shown.length === 1 ? "course" : "courses"}
      </p>

      <div className={styles.semesters}>
        {shown.length === 0 && <p className={styles.none}>No courses match both filters.</p>}
        <AnimatePresence initial={false} mode="popLayout">
          {bySemester(shown).map((semester) => (
            <motion.section
              key={semester.name}
              layout="position"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={styles.semester}
            >
              <h2 className="display display-md">{semester.name}</h2>
              <ul className={styles.rows}>
                {semester.courses.map((course) => (
                  <li key={course.id} className={styles.row}>
                    <details>
                      <summary>
                        <span className={styles.title}>{course.title}</span>
                        <span className={styles.meta}>
                          {course.code}, {course.category}
                        </span>
                        <span className={`${styles.meta} max-[900px]:hidden`}>{course.credits ? `${course.credits} credits` : ""}</span>
                        {course.grade ? (
                          <span className={styles.grade} data-word={course.grade.length > 1 || undefined}>
                            <span className="sr-only">Grade: </span>
                            {course.grade}
                          </span>
                        ) : null}
                      </summary>
                      <div className={styles.more}>
                        {course.description ? <p>{course.description}</p> : null}
                        {course.topics?.length ? (
                          <ul aria-label="Topics" className="capsules">
                            {course.topics.map((topic) => (
                              <li key={topic}>{topic}</li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}

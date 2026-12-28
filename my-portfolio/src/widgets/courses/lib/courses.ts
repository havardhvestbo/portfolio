import type { Course } from "@/entities/portfolio/model/portfolio";

const POINTS: Record<string, number> = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 };
const SEASONS = { spring: 0, summer: 1, fall: 2 } as const;

export type Semester = { name: string; courses: Course[] };

/** Courses by semester, oldest first. */
export function bySemester(courses: Course[]): Semester[] {
  const semesters = new Map<number, Semester>();
  for (const course of courses) {
    const season = course.semester;
    const order = Number(course.year) * 10 + (season ? SEASONS[season] : 9);
    const name = season ? `${season[0].toUpperCase()}${season.slice(1)} ${course.year}` : course.year;
    const semester = semesters.get(order) ?? { name, courses: [] };
    semester.courses.push(course);
    semesters.set(order, semester);
  }
  return [...semesters].sort(([a], [b]) => a - b).map(([, semester]) => semester);
}

/** Average of the letter grades on a scale where A is 5, weighted by credits. Pass/fail courses do not count. */
export function averageGrade(courses: Course[]) {
  let points = 0;
  let credits = 0;
  for (const { grade, credits: worth } of courses) {
    if (!grade || !(grade in POINTS) || !worth) continue;
    points += POINTS[grade] * worth;
    credits += worth;
  }
  return credits ? points / credits : null;
}

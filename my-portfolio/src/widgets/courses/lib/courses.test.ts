import { describe, expect, it } from "vitest";
import type { Course } from "@/entities/portfolio/model/portfolio";
import { averageGrade, bySemester } from "./courses";

const course = (overrides: Partial<Course>): Course => ({
  id: "id",
  code: "CODE",
  title: "Course",
  institution: "NTNU",
  level: "bachelor",
  year: "2022",
  category: "programming",
  ...overrides,
});

describe("averageGrade", () => {
  it("weights letter grades by credits and leaves out pass/fail and uncredited courses", () => {
    const courses = [
      course({ grade: "A", credits: 10 }),
      course({ grade: "C", credits: 30 }),
      course({ grade: "Passed", credits: 100 }),
      course({ grade: "F" }),
    ];
    expect(averageGrade(courses)).toBeCloseTo((5 * 10 + 3 * 30) / 40);
  });

  it("has nothing to say when no course has a letter grade", () => {
    expect(averageGrade([course({ grade: "Passed", credits: 10 })])).toBeNull();
  });
});

describe("bySemester", () => {
  it("runs from the oldest semester to the newest, with spring before summer and fall", () => {
    const names = bySemester([
      course({ year: "2023", semester: "fall" }),
      course({ year: "2023", semester: "spring" }),
      course({ year: "2021", semester: "fall" }),
      course({ year: "2023", semester: "summer" }),
      course({ year: "2023", semester: "spring" }),
    ]).map(({ name, courses }) => `${name}: ${courses.length}`);
    expect(names).toEqual(["Fall 2021: 1", "Spring 2023: 2", "Summer 2023: 1", "Fall 2023: 1"]);
  });
});

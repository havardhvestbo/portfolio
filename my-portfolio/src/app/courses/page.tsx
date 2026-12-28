import type { Metadata } from "next";
import { getCourses, loadPortfolioData } from "@/entities/portfolio/api/portfolio-api";
import { Unavailable } from "@/shared/ui/Unavailable";
import { averageGrade } from "@/widgets/courses/lib/courses";
import { CourseTimetable } from "@/widgets/courses/ui/CourseTimetable";

export const metadata: Metadata = {
  title: "Courses",
  description: "Coursework from Håvard Vestbø’s computer engineering and technology management degrees at NTNU.",
};

export default async function CoursesPage() {
  const courses = await loadPortfolioData("courses page data", () => getCourses(), []);

  if (courses.length === 0) return <Unavailable title="Courses" />;

  const credits = courses.reduce((sum, course) => sum + (course.credits ?? 0), 0);
  const average = averageGrade(courses);

  return (
    <div data-surface="ground" style={{ background: "var(--ground)", color: "var(--ground-ink)" }}>
      <div className="wrap">
        <div className="page-head">
          <h1 className="display page-title">Courses</h1>
          <p className="prose-lead">
            {courses.length} courses and {credits} credits across two degrees at NTNU.
            {average ? ` My weighted average is ${average.toFixed(1)}, where an A is 5 and an E is 1.` : ""} Open a course to see what it covered.
          </p>
        </div>
        <CourseTimetable courses={courses} />
      </div>
    </div>
  );
}

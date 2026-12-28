import type { Education, Experience } from "@/entities/portfolio/model/portfolio";
import { parsePeriod } from "./period";

export type JourneyStop = {
  id: string;
  place: string;
  title: string;
  organisation: string;
  period: string;
  summary: string;
};

/** Everything that happened somewhere, in the order it started. */
export function buildJourney(experiences: Experience[], education: Education[]): JourneyStop[] {
  const work = experiences.map(({ id, location, title, company, period, summary, description }) => ({
    id,
    place: location,
    title,
    organisation: company,
    period,
    summary: summary ?? description,
  }));
  const studies = education.map(({ id, location, degree, institution, period, summary, description }) => ({
    id,
    place: location,
    title: degree,
    organisation: institution,
    period,
    summary: summary ?? description ?? "",
  }));

  return [...work, ...studies]
    .filter((stop): stop is JourneyStop => Boolean(stop.place && parsePeriod(stop.period)))
    .sort((a, b) => parsePeriod(a.period)!.start - parsePeriod(b.period)!.start);
}

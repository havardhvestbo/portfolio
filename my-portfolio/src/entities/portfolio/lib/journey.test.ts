import { describe, expect, it } from "vitest";
import type { Education, Experience } from "@/entities/portfolio/model/portfolio";
import { buildJourney } from "./journey";
import { formatPeriod } from "./period";

describe("formatPeriod", () => {
  it.each([
    ["2021-08 – 2024-06", "2021–2024"],
    ["2024-06 – 2024-07", "June–July 2024"],
    ["2024-06 – 2024-06", "June 2024"],
    ["2026-08 – Present", "Since August 2026"],
    ["2023-12 – 2024-01", "2023–2024"],
    ["Summer 2020", "Summer 2020"],
  ])("writes %s as %s", (period, expected) => {
    expect(formatPeriod(period)).toBe(expected);
  });
});

describe("buildJourney", () => {
  const job = (overrides: Partial<Experience>): Experience => ({
    id: "job",
    title: "Developer",
    company: "Bouvet",
    period: "2026-08 – Present",
    description: "Everything about the job.",
    location: "Oslo",
    type: "work",
    ...overrides,
  });
  const degree: Education = { id: "degree", degree: "BSc", institution: "NTNU", period: "2021-08 – 2024-06", location: "Ålesund", summary: "Learned a lot." };

  it("puts work and studies in the order they started", () => {
    const stops = buildJourney([job({}), job({ id: "farm", period: "2017-03 – 2020-08", location: "Varhaug" })], [degree]);

    expect(stops.map(({ id, place }) => `${id} in ${place}`)).toEqual(["farm in Varhaug", "degree in Ålesund", "job in Oslo"]);
  });

  it("leaves out what has no place or no dates", () => {
    expect(buildJourney([job({ location: undefined }), job({ period: "A while ago" })], [])).toEqual([]);
  });

  it("uses the description when there is no summary", () => {
    const [studies, work] = buildJourney([job({})], [degree]);

    expect(studies.summary).toBe("Learned a lot.");
    expect(work.summary).toBe("Everything about the job.");
  });
});

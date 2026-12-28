// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PersonalInfo } from "@/entities/portfolio/model/portfolio";
import { HeroSection } from "@/widgets/home/ui/HeroSection";

const setTheme = vi.fn();

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme }),
}));

const personalInfo: PersonalInfo = {
  name: "Håvard Hetland Vestbø",
  title: "Developer",
  description: "Builds products.",
  email: "havard@example.com",
  location: "Oslo",
  availabilityLabel: "Available soon",
  social: {},
  highlightMetric: { value: "5+", label: "Years shipping" },
  aboutParagraphs: ["Paragraph"],
  technologies: ["React", "TypeScript"],
};

afterEach(() => {
  cleanup();
  setTheme.mockClear();
});

describe("HeroSection", () => {
  it("prefers status over the availability label", () => {
    render(<HeroSection personalInfo={{ ...personalInfo, status: "Developer at Bouvet ASA" }} />);

    expect(screen.getByText("Developer at Bouvet ASA")).toBeInTheDocument();
    expect(screen.queryByText("Available soon")).not.toBeInTheDocument();
  });

  it("falls back to the availability label when there is no status", () => {
    render(<HeroSection personalInfo={personalInfo} />);

    expect(screen.getByText("Available soon")).toBeInTheDocument();
  });

  it("announces the full name once, although the letters are drawn one by one", () => {
    render(<HeroSection personalInfo={personalInfo} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Håvard Hetland Vestbø");
  });

  it("turns day into night with the sun over the å", () => {
    render(<HeroSection personalInfo={personalInfo} />);

    fireEvent.click(screen.getByRole("button", { name: "Switch to night" }));

    expect(setTheme).toHaveBeenCalledWith("dark");
  });

  it("leaves the sun out of a name without an å", () => {
    render(<HeroSection personalInfo={{ ...personalInfo, name: "Kari Nordmann" }} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

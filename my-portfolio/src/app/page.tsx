import { getPortfolioSnapshot, loadPortfolioData } from "@/entities/portfolio/api/portfolio-api";
import { buildJourney } from "@/entities/portfolio/lib/journey";
import { Unavailable } from "@/shared/ui/Unavailable";
import { AboutSection } from "@/widgets/home/ui/AboutSection";
import { HeroSection } from "@/widgets/home/ui/HeroSection";
import { JourneySection } from "@/widgets/home/ui/JourneySection";
import { ToolsSection } from "@/widgets/home/ui/ToolsSection";
import { WorkSection } from "@/widgets/home/ui/WorkSection";

export default async function HomePage() {
  const snapshot = await loadPortfolioData("homepage snapshot", () => getPortfolioSnapshot(), null);

  if (!snapshot) return <Unavailable title="Håvard Vestbø" />;

  return (
    <>
      <HeroSection personalInfo={snapshot.personalInfo} />
      <WorkSection projects={snapshot.projects} />
      <AboutSection personalInfo={snapshot.personalInfo} />
      <JourneySection stops={buildJourney(snapshot.experiences, snapshot.education)} />
      <ToolsSection skills={snapshot.skills} />
    </>
  );
}

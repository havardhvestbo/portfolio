import type { Metadata } from "next";
import { Saira, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/app/providers/AppProviders";
import {
  getNavigation,
  getPersonalInfo,
  getSiteConfig,
  loadPortfolioData,
} from "@/entities/portfolio/api/portfolio-api";
import type { NavLink, SocialLink } from "@/entities/portfolio/model/portfolio";
import { Footer } from "@/widgets/footer/ui/Footer";
import { Navbar } from "@/widgets/navigation/ui/Navbar";
import { RouteTransition } from "@/widgets/route-transition/ui/RouteTransition";

// Portfolio content is served by the API at runtime, not frozen into the build output.
export const dynamic = "force-dynamic";

const saira = Saira({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-saira",
});

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
});

const FALLBACK_METADATA: Metadata = {
  title: { default: "Håvard Vestbø — Full-Stack Developer", template: "%s | Håvard Vestbø" },
  description: "Håvard Vestbø is a full-stack developer at Bouvet in Oslo. Explore frontend and full-stack work, his career path, and ways to connect.",
  metadataBase: new URL("http://localhost:3000"),
  twitter: { card: "summary_large_image" },
};

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await loadPortfolioData("site metadata", () => getSiteConfig(), null);

  if (!siteConfig) {
    return FALLBACK_METADATA;
  }

  // Next uses app/opengraph-image.png unless the API names another image.
  const images = siteConfig.ogImage ? { images: [siteConfig.ogImage] } : {};

  return {
    title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
    description: siteConfig.description,
    metadataBase: new URL(siteConfig.url),
    openGraph: {
      title: siteConfig.name,
      description: siteConfig.description,
      url: siteConfig.url,
      siteName: siteConfig.name,
      type: "website",
      ...images,
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: siteConfig.description,
      ...images,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [navLinks, personalInfo] = await Promise.all([
    loadPortfolioData("navigation", () => getNavigation(), [] as NavLink[]),
    loadPortfolioData("personal info", () => getPersonalInfo(), null),
  ]);
  const socialLinks: Record<string, SocialLink> = personalInfo?.social ?? {};

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${saira.variable} ${schibsted.variable}`} suppressHydrationWarning>
      <body>
        <AppProviders>
          <a href="#main-content" className="skip-link">Skip to content</a>
          <Navbar navLinks={navLinks} social={socialLinks} />
          <main id="main-content">{children}</main>
          <Footer personalInfo={personalInfo} />
          <RouteTransition />
        </AppProviders>
      </body>
    </html>
  );
}

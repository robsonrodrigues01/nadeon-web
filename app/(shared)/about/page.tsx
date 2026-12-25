import type { Metadata } from "next";
import { labsProvider } from "@/lib/providers";
import { buildMetadata, buildOrganizationJsonLd, JsonLd } from "@/lib/seo";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Newsletter } from "@/components/brand/newsletter";
import { Footer } from "@/components/layout/footer";
import { AboutHero } from "./_components/about-hero";
import { LabelStory } from "./_components/label-story";
import { Process } from "./_components/process";
import { Lines } from "./_components/lines";
import { Mission } from "./_components/mission";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "About | Nadeon Labs",
    description:
      "Nadeon Labs makes NMN and NAD+ formulas for people and pets in our own lab, in small numbered lots.",
    pathname: "/about",
  });
}

export default async function AboutPage() {
  const lots = await labsProvider.listLots();
  const hasReports = lots.some((lot) => lot.coaUrl && lot.status !== "pending");

  return (
    <>
      <JsonLd
        id="ld-organization"
        data={buildOrganizationJsonLd() as unknown as Record<string, unknown>}
      />
      <AnnouncementBar line="human" />
      <Header variant="human" />

      <main id="main-content" className="flex-1" tabIndex={-1}>
        <AboutHero />
        <LabelStory />
        <Process hasReports={hasReports} />
        <Lines />
        <Mission />
      </main>

      <Newsletter
        variant="human"
        title="Join the Nadeon list"
        subtitle="10% off your first order, plus new science, launches and members-only offers. No spam."
        buttonText="Get 10% off"
      />
      <Footer line="human" />
    </>
  );
}

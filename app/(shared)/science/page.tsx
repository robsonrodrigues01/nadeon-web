import type { Metadata } from "next";
import { catalogProvider, labsProvider } from "@/lib/providers";
import { buildBreadcrumbJsonLd, buildMetadata, JsonLd } from "@/lib/seo";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Newsletter } from "@/components/brand/newsletter";
import { Footer } from "@/components/layout/footer";
import { BottomCta } from "@/app/(human)/human/_components/bottom-cta";
import { ScienceHero } from "./_components/science-hero";
import { NadAndAge } from "./_components/nad-and-age";
import { Research } from "./_components/research";
import { STUDIES } from "./_components/research-data";
import { NmnPathway } from "./_components/nmn-pathway";
import { WhatNadDoes } from "./_components/what-nad-does";
import { IngredientsSection } from "./_components/ingredients-section";
import { HowWeTest } from "./_components/how-we-test";
import { LabReports } from "./_components/lab-reports";
import type { ScienceFaqItem } from "./_components/science-faq";
import { ScienceQuestions } from "./_components/science-questions";
import { buildIngredients, getNmnDose } from "./_components/ingredient-data";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "The Science",
    description:
      "NAD+ is a coenzyme found in every living cell. Here is what it does, how NMN becomes NAD+, and how we test what goes into every jar.",
    pathname: "/science",
  });
}

// Só entram perguntas com resposta aprovada.
function buildFaqItems(bioHackDose: string | undefined): ScienceFaqItem[] {
  return [
    {
      question: "Is NMN the same as NAD+?",
      answer:
        "No. NMN is a precursor, the building block your cells convert into NAD+ in a single enzyme step. NAD+ is the coenzyme itself. We make formulas with each, and some people use both.",
    },
    ...(STUDIES.length > 0
      ? [
          {
            question: "Is there clinical research on NMN?",
            answer:
              "Yes, but it is still early. Several small studies in people found higher NAD+ levels in blood after taking NMN. Whether that leads to a health benefit is not yet established. These studies did not test Nadeon products.",
          },
          {
            question: "Is NMN better than NR?",
            answer:
              "There is no good evidence that it is. NR (nicotinamide riboside) is another form of vitamin B3 your body can use to make NAD+. In one 14-day study, NMN and NR raised NAD+ in blood by similar amounts.",
          },
          {
            question: "Is it safe to take NMN long term?",
            answer:
              "Researchers do not know yet. A 2026 review found no clear increase in side effects in trials that lasted from 14 days to 24 weeks. Longer studies are still needed, so talk to your doctor first.",
          },
        ]
      : []),
    ...(bioHackDose
      ? [
          {
            question: "How much NMN is in BioHack?",
            answer: `BioHack has ${bioHackDose} of NMN per serving. Check the label for the serving size.`,
          },
        ]
      : []),
    {
      question: "Why do some formulas add resveratrol or TMG?",
      answer:
        "Resveratrol is a plant polyphenol often paired with NMN and NAD+. Research on taking either one together with NMN is still limited. TMG supports normal methylation.*",
    },
    {
      question: "Should I talk to my doctor first?",
      answer:
        "Yes, especially if you are pregnant or nursing, take medication or have a medical condition.",
    },
  ];
}

export default async function SciencePage() {
  const [humanProducts, lots] = await Promise.all([
    catalogProvider.getProducts({ line: "human" }),
    labsProvider.listLots(),
  ]);
  const ingredients = buildIngredients(humanProducts);
  const faqItems = buildFaqItems(getNmnDose(humanProducts, "biohack"));
  const hasReports = lots.some((lot) => lot.coaUrl && lot.status !== "pending");

  return (
    <>
      <JsonLd
        id="ld-breadcrumb"
        data={
          buildBreadcrumbJsonLd([
            { name: "Home", url: "/" },
            { name: "Science", url: "/science" },
          ]) as unknown as Record<string, unknown>
        }
      />
      <AnnouncementBar line="human" />
      <Header variant="human" />

      <main id="main-content" className="flex-1" tabIndex={-1}>
        <ScienceHero />
        <WhatNadDoes />
        <NmnPathway />
        <NadAndAge />
        <Research studies={STUDIES} />
        <IngredientsSection ingredients={ingredients} />
        <HowWeTest hasReports={hasReports} />
        <LabReports products={humanProducts} lots={lots} />
        <ScienceQuestions items={faqItems} />
        <BottomCta />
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

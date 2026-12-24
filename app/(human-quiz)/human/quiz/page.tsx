import React from "react";
import type { Metadata } from "next";
import { buildMetadata, buildBreadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { catalogProvider } from "@/lib/providers";
import { toQuizProducts } from "@/lib/quiz/human";
import { HumanQuizClient } from "./_components/human-quiz-client";

export const metadata: Metadata = buildMetadata({
  title: "Human NAD+ Routine Quiz | Nadeon Labs",
  description:
    "Take our 60-second quiz to find your personalized cellular longevity and NAD+ routine.",
  pathname: "/human/quiz",
});

export default async function HumanQuizPage() {
  const catalog = await catalogProvider.getProducts({ line: "human" });
  const breadcrumbsJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Human", url: "/human" },
    { name: "Quiz", url: "/human/quiz" },
  ]);

  return (
    <>
      <JsonLd
        data={breadcrumbsJsonLd as unknown as Record<string, unknown>}
        id="human-quiz-breadcrumbs"
      />
      <HumanQuizClient products={toQuizProducts(catalog)} />
    </>
  );
}

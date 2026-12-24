import React from "react";
import type { Metadata } from "next";
import { buildBreadcrumbJsonLd, buildMetadata, JsonLd } from "@/lib/seo";
import { catalogProvider } from "@/lib/providers";
import { toPetProducts } from "@/lib/quiz/pet";
import { PetRegulatoryNotice } from "@/app/(pet)/pet/_components/pet-regulatory-notice";
import { PetQuizClient } from "./_components/pet-quiz-client";

export const metadata: Metadata = buildMetadata({
  title: "Dog, Cat and Horse Quiz | Nadeon Labs",
  description:
    "Answer a few quick questions about your dog, cat or horse and see a daily routine with the right amount to give.",
  pathname: "/pet/quiz",
});

export default async function PetQuizPage() {
  const catalog = await catalogProvider.getProducts({ line: "pet" });
  const breadcrumbsJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Pet", url: "/pet" },
    { name: "Quiz", url: "/pet/quiz" },
  ]);

  return (
    <>
      <JsonLd
        data={breadcrumbsJsonLd as unknown as Record<string, unknown>}
        id="pet-quiz-breadcrumbs"
      />
      <PetQuizClient products={toPetProducts(catalog)} />
      <PetRegulatoryNotice />
    </>
  );
}

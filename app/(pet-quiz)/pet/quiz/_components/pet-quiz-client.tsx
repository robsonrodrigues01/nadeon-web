"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { QuizDefinition } from "@/lib/quiz";
import type { Product, Kit } from "@/lib/contracts/catalog";
import { QuizWizard } from "@/components/commerce/quiz/quiz-wizard";
import { QuizHeader } from "@/components/commerce/quiz/quiz-header";
import { QuizFooter } from "@/components/commerce/quiz/quiz-footer";

export interface PetQuizClientProps {
  quiz: QuizDefinition;
  productsMap?: Record<string, Product>;
  kitsMap?: Record<string, Kit>;
}

export function PetQuizClient({
  quiz,
  productsMap = {},
  kitsMap = {},
}: PetQuizClientProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-bg text-fg">
      <QuizHeader line="pet" exitHref="/pet" />
      <main
        className="flex-1 mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-12"
        id="main-content"
        tabIndex={-1}
      >
        <QuizWizard
          initialQuiz={quiz}
          productsMap={productsMap}
          kitsMap={kitsMap}
          onExit={() => router.push("/pet")}
        />
      </main>
      <QuizFooter />
    </div>
  );
}

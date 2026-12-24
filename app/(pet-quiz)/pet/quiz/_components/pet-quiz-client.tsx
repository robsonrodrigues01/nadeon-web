"use client";

import { RoutineQuiz } from "@/components/commerce/routine-quiz/routine-quiz";
import { PET_QUIZ } from "@/lib/quiz/pet";
import type { QuizProducts } from "@/lib/quiz/routine";

export function PetQuizClient({ products }: { products: QuizProducts }) {
  return <RoutineQuiz quiz={PET_QUIZ} products={products} />;
}

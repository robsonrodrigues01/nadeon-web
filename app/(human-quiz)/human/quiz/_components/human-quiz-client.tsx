"use client";

import { RoutineQuiz } from "@/components/commerce/routine-quiz/routine-quiz";
import { HUMAN_QUIZ } from "@/lib/quiz/human";
import type { QuizProducts } from "@/lib/quiz/routine";

export function HumanQuizClient({ products }: { products: QuizProducts }) {
  return <RoutineQuiz quiz={HUMAN_QUIZ} products={products} />;
}

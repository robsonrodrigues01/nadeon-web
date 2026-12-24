// What the Human and Pet quizzes share. Each one brings its own questions,
// products and photos; the screens live in components/commerce/routine-quiz.

import type { Product } from "@/lib/contracts/catalog";

export type Answers = Partial<Record<string, string>>;

/** What the quiz needs from a catalog product. */
export interface QuizProduct {
  name: string;
  technicalName: string;
  image: string;
  variantId: string;
  price: number;
  servings: number;
  shape?: Shape;
}
export type QuizProducts = Partial<Record<string, QuizProduct>>;
export type Shape = "jar" | "box" | "pouch";

export interface QuizOption<Slug extends string = string> {
  value: string;
  label: string;
  text: string;
  pack?: Slug;
}
export interface Question<Slug extends string = string> {
  title: string;
  hint: string;
  options: QuizOption<Slug>[];
}

export interface QuizPhoto {
  screen: string;
  src: string;
  position: string;
}

export interface RoutineQuiz {
  line: "human" | "pet";
  start: { title: string; lead: string };
  /** Health advice at the end of the result. */
  advice: string;
  /** Answers left out of "Based on". */
  quiet: string[];
  photos(answers: Answers): QuizPhoto[];
  /** "Your", or whose routine it is. */
  owner(answers: Answers): string;
  /** The questions for these answers, in order. The last one is "size". */
  steps(answers: Answers): string[];
  question(step: string, answers: Answers, products: QuizProducts): Question;
  routine(answers: Answers, products: QuizProducts, size?: number): string[];
  alternatives(answers: Answers, products: QuizProducts): string[];
  item(
    slug: string,
    answers: Answers,
    products: QuizProducts
  ): { when: string; why: string; note?: string };
}

/** Products missing from the catalog are never suggested. */
export function pickProducts(
  catalog: Product[],
  items: Record<string, { shape?: Shape }>
): QuizProducts {
  const products: QuizProducts = {};
  for (const [slug, { shape }] of Object.entries(items)) {
    const product = catalog.find((item) => item.slug === slug);
    const variant = product?.variants[0];
    if (!product || !variant) continue;
    products[slug] = {
      name: product.name,
      technicalName: product.technicalName,
      image: product.images[0],
      variantId: variant.id,
      price: variant.price.amount,
      servings: product.servingsPerJar ?? 0,
      shape,
    };
  }
  return products;
}

/** The first question without a valid answer. Changing one can void the next. */
export function firstMissing(
  quiz: Pick<RoutineQuiz, "steps" | "question">,
  answers: Answers,
  products: QuizProducts
): string | undefined {
  return quiz
    .steps(answers)
    .find(
      (step) =>
        !quiz
          .question(step, answers, products)
          .options.some((option) => option.value === answers[step])
    );
}

const COUNT = ["One", "Two", "Three"];

/** One option per bundle size, up to every product in `list`. */
export function sizeQuestion(
  list: string[],
  products: QuizProducts,
  routine: (size: number) => string[]
): Question<never> {
  return {
    title: "How many products?",
    hint: list[0] ? `Every option includes ${products[list[0]]?.name}.` : "",
    options: COUNT.slice(0, list.length).map((label, i) => ({
      value: String(i + 1),
      label,
      text: routine(i + 1)
        .map((slug) => products[slug]?.name)
        .join(" + "),
    })),
  };
}

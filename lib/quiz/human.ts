// Human quiz: what each answer suggests. Questions are about the person, never
// about ingredients. Names, prices and photos come from the catalog.

import type { Product } from "@/lib/contracts/catalog";

export type HumanSlug =
  | "biohack"
  | "biohack-powder"
  | "full-charge"
  | "prime"
  | "renew"
  | "powerhouse"
  | "glow"
  | "fresh-start"
  | "double-shot"
  | "cold-brew"
  | "day-shift"
  | "night-shift"
  | "daylight";

export type HumanStep = "goal" | "want" | "how" | "vitd" | "size";
export type HumanAnswers = Partial<Record<HumanStep, string>>;

/** What the quiz needs from a catalog product. */
export interface QuizProduct {
  name: string;
  technicalName: string;
  image: string;
  variantId: string;
  price: number;
}
export type QuizProducts = Partial<Record<HumanSlug, QuizProduct>>;

export interface HumanOption {
  value: string;
  label: string;
  text: string;
  pack?: HumanSlug;
}

/** `when` and `why` on the result, in the order the routine is taken. */
export const ROUTINE: Record<
  HumanSlug,
  { when: string; why: string; shape?: "jar" | "box" }
> = {
  biohack: {
    when: "In the morning",
    why: "500 mg of NMN, which your body uses to make NAD+. Supports cellular energy.*",
  },
  "biohack-powder": {
    when: "In the morning, in a drink",
    why: "500 mg of NMN, which your body uses to make NAD+. Nothing else added. Supports cellular energy.*",
    shape: "jar",
  },
  "full-charge": {
    when: "In the morning",
    why: "NMN, TMG, resveratrol and quercetin in one formula.*",
  },
  prime: {
    when: "Once a day, in a drink",
    why: "250 mg of pure NAD+ per scoop. NAD+ is the coenzyme your cells use to make energy.*",
    shape: "jar",
  },
  renew: {
    when: "With lunch",
    why: "Direct NAD+ with trans-resveratrol. Cellular renewal support and antioxidant defense.*",
  },
  powerhouse: {
    when: "Once a day, one dropper",
    why: "Ubiquinol, astaxanthin and tocotrienols in MCT oil. Supports mitochondrial energy.*",
  },
  glow: {
    when: "Once a day, in a drink",
    why: "Collagen, NMN, ergothioneine and biotin. Supports skin elasticity and nail strength.*",
    shape: "jar",
  },
  "fresh-start": {
    when: "Morning and night, first",
    why: "Lightweight essence with NMN, NAD+ and hyaluronate.",
    shape: "box",
  },
  "double-shot": {
    when: "Morning and night, on the face",
    why: "Concentrated face serum with NMN, NAD+ and panthenol.",
    shape: "box",
  },
  "cold-brew": {
    when: "Morning and night, around the eyes",
    why: "Cooling serum with NMN, caffeine and hyaluronate.",
    shape: "box",
  },
  "day-shift": {
    when: "Every morning",
    why: "Gel-cream with NMN, NAD+ and squalane. Works under makeup.",
    shape: "box",
  },
  "night-shift": {
    when: "Every night",
    why: "Night cream with NMN, shea butter and squalane.",
    shape: "box",
  },
  daylight: {
    when: "Once a day, with a meal",
    why: "Vitamin D3 2,000 IU with K2 MK-7.*",
  },
};
export const HUMAN_SLUGS = Object.keys(ROUTINE) as HumanSlug[];
const SKINCARE = HUMAN_SLUGS.filter((slug) => ROUTINE[slug].shape === "box");

// goal > want > how. A plain slug means the "how" question is not needed.
type Pick = HumanSlug | Record<string, HumanSlug>;
const MORNING = {
  caps: "biohack",
  powder: "biohack-powder",
  drops: "powerhouse",
} as const;
const PICK: Record<string, Record<string, Pick>> = {
  energy: {
    am: MORNING,
    pm: { caps: "renew", powder: "prime", drops: "powerhouse" },
    unsure: MORNING,
  },
  aging: { most: "full-charge", short: "renew", unsure: "full-charge" },
  skin: {
    drink: "glow",
    cream: Object.fromEntries(SKINCARE.map((slug) => [slug, slug])),
  },
};

// Second and third products, in order. Never repeat NMN, NAD+ or resveratrol
// from another supplement in the same routine.
const WITH: Record<Exclude<HumanSlug, "daylight">, HumanSlug[]> = {
  biohack: ["renew", "powerhouse"],
  "biohack-powder": ["prime", "powerhouse"],
  renew: ["biohack", "powerhouse"],
  prime: ["biohack-powder", "powerhouse"],
  powerhouse: ["biohack", "renew"],
  "full-charge": ["powerhouse", "prime"],
  glow: ["double-shot", "night-shift"],
  "fresh-start": ["double-shot", "day-shift"],
  "double-shot": ["fresh-start", "night-shift"],
  "cold-brew": ["double-shot", "fresh-start"],
  "day-shift": ["night-shift", "double-shot"],
  "night-shift": ["day-shift", "double-shot"],
};

const option = (
  value: string,
  label: string,
  text: string,
  pack?: HumanSlug
): HumanOption => ({ value, label, text, pack });

const GOALS = [
  option(
    "energy",
    "More energy",
    "For your day, from morning to evening*",
    "biohack"
  ),
  option(
    "aging",
    "Healthy aging",
    "Daily support as you get older*",
    "full-charge"
  ),
  option(
    "skin",
    "Skin, hair and nails",
    "From a daily drink or from creams*",
    "glow"
  ),
];

interface Question {
  title: string;
  hint: string;
  options: HumanOption[];
}

const WANT: Record<string, Question> = {
  energy: {
    title: "When do you feel most tired?",
    hint: "Think about a normal day.",
    options: [
      option(
        "am",
        "In the morning",
        "It takes me a while to get going",
        "biohack"
      ),
      option("pm", "In the afternoon", "I slow down after lunch", "renew"),
      option(
        "unsure",
        "It changes, or not sure",
        "We start with our simplest formula",
        "biohack-powder"
      ),
    ],
  },
  aging: {
    title: "Which sounds more like you?",
    hint: "There is no wrong answer.",
    options: [
      option(
        "most",
        "I want it all in one",
        "One product with four ingredients",
        "full-charge"
      ),
      option(
        "short",
        "I like short labels",
        "One product with two ingredients",
        "renew"
      ),
      option("unsure", "Not sure yet", "We suggest the all-in-one"),
    ],
  },
  skin: {
    title: "How do you want to do it?",
    hint: "You can add the other one later.",
    options: [
      option(
        "drink",
        "With a daily drink",
        "A powder you stir into coffee or water",
        "glow"
      ),
      option(
        "cream",
        "With creams and serums",
        "Products you put on your face",
        "double-shot"
      ),
    ],
  },
};

const FORMS: Record<string, [label: string, text: string]> = {
  caps: ["Capsules", "Two a day, with water"],
  powder: ["Powder", "One scoop a day, in a drink"],
  drops: ["Drops", "One dropper a day"],
};

const SKIN_STEP: Question = {
  title: "Which step are you missing?",
  hint: "Not sure? Start with the serum.",
  options: [
    option(
      "fresh-start",
      "Right after washing",
      "A light layer before everything else",
      "fresh-start"
    ),
    option(
      "double-shot",
      "A serum",
      "For the whole face, day and night",
      "double-shot"
    ),
    option("cold-brew", "Under the eyes", "A cooling serum", "cold-brew"),
    option(
      "day-shift",
      "A day cream",
      "Light, works under makeup",
      "day-shift"
    ),
    option(
      "night-shift",
      "A night cream",
      "Richer, for while you sleep",
      "night-shift"
    ),
  ],
};

const VITAMIN_D: Question = {
  title: "Do you already take vitamin D?",
  hint: "If you do, we leave it out of your routine.",
  options: [
    option("no", "No, or not sure", "We can add vitamin D drops", "daylight"),
    option("yes", "Yes", "We will suggest something else"),
  ],
};

const COUNT = ["One", "Two", "Three"];

const wanted = (answers: HumanAnswers): Pick | undefined =>
  PICK[answers.goal ?? ""]?.[answers.want ?? ""];

function mainPick(answers: HumanAnswers): HumanSlug | undefined {
  const pick = wanted(answers);
  return typeof pick === "string" ? pick : pick?.[answers.how ?? ""];
}

/** Products missing from the catalog are never suggested. */
export function toQuizProducts(catalog: Product[]): QuizProducts {
  const products: QuizProducts = {};
  for (const slug of HUMAN_SLUGS) {
    const product = catalog.find((item) => item.slug === slug);
    const variant = product?.variants[0];
    if (!product || !variant) continue;
    products[slug] = {
      name: product.name,
      technicalName: product.technicalName,
      image: product.images[0],
      variantId: variant.id,
      price: variant.price.amount,
    };
  }
  return products;
}

/** The questions this person sees, in order. */
export function humanSteps(answers: HumanAnswers): HumanStep[] {
  const skipHow = typeof wanted(answers) === "string";
  return ["goal", "want", ...(skipHow ? [] : ["how" as const]), "vitd", "size"];
}

/** Every product worth suggesting, best first, limited to what is on sale. */
function ranked(answers: HumanAnswers, products: QuizProducts): HumanSlug[] {
  const main = mainPick(answers);
  if (!main || main === "daylight") return [];
  const list = [main, ...WITH[main]];
  if (main === "powerhouse" && answers.want === "pm")
    list.push(list.splice(1, 1)[0]);
  // In skin the second product is still a skin one; vitamin D comes third.
  if (answers.vitd === "no")
    list.splice(answers.goal === "skin" ? 2 : 1, 0, "daylight");
  return list.filter((slug) => products[slug]);
}

/** The first `size` products, in the order they are taken. */
export function humanRoutine(
  answers: HumanAnswers,
  products: QuizProducts,
  size = Number(answers.size)
): HumanSlug[] {
  return ranked(answers, products)
    .slice(0, size)
    .sort((a, b) => HUMAN_SLUGS.indexOf(a) - HUMAN_SLUGS.indexOf(b));
}

export function humanAlternatives(
  answers: HumanAnswers,
  products: QuizProducts
): HumanSlug[] {
  const skin = answers.goal === "skin";
  const routine = humanRoutine(answers, products);
  const pool: HumanSlug[] = [
    ...ranked(answers, products),
    ...(skin ? SKINCARE : []),
    "glow",
    "double-shot",
  ];
  return [...new Set(pool)]
    .filter((slug) => products[slug] && !routine.includes(slug))
    .slice(0, skin ? 4 : 2);
}

export function humanQuestion(
  step: HumanStep,
  answers: HumanAnswers,
  products: QuizProducts
): Question {
  if (step === "goal")
    return {
      title: "What is your main goal?",
      hint: "Pick the one that matters most right now.",
      options: GOALS,
    };
  if (step === "want") return WANT[answers.goal ?? ""] ?? WANT.energy;
  if (step === "vitd") return VITAMIN_D;
  if (step === "how") {
    if (answers.goal === "skin") return SKIN_STEP;
    const forms = wanted(answers);
    return {
      title: "What is easiest for you?",
      hint: "Pick the one you would really take every day.",
      options: Object.entries(typeof forms === "object" ? forms : {}).map(
        ([form, slug]) => option(form, ...FORMS[form], slug)
      ),
    };
  }
  const list = ranked(answers, products);
  return {
    title: "How many products?",
    hint: list[0] ? `Every option includes ${products[list[0]]?.name}.` : "",
    options: COUNT.slice(0, list.length).map((label, i) =>
      option(
        String(i + 1),
        label,
        humanRoutine(answers, products, i + 1)
          .map((slug) => products[slug]?.name)
          .join(" + ")
      )
    ),
  };
}

/** The first question without a valid answer. Changing one can void the next. */
export function missingStep(
  answers: HumanAnswers,
  products: QuizProducts
): HumanStep | undefined {
  return humanSteps(answers).find(
    (step) =>
      !humanQuestion(step, answers, products).options.some(
        (o) => o.value === answers[step]
      )
  );
}

// Pet quiz: what each answer suggests and how much to give. Questions are about
// the animal, never about ingredients. Names, prices and photos come from the
// catalog. Amounts and actives come from the product labels: the catalog also
// lists NMN in the oils and drops, and the labels do not.

import type { Product } from "@/lib/contracts/catalog";
import {
  firstMissing,
  pickProducts,
  sizeQuestion,
  type Question as QuizQuestion,
  type QuizOption,
  type QuizProducts,
  type RoutineQuiz,
  type Shape,
} from "./routine";

export type PetSlug =
  | "more-good-years"
  | "golden-years"
  | "still-sharp"
  | "shine-on"
  | "good-days"
  | "second-wind"
  | "more-good-years-oil"
  | "golden-years-oil"
  | "still-sharp-oil"
  | "shine-on-oil"
  | "high-jump"
  | "purr-mode"
  | "long-stride"
  | "solid-ground";

export type PetStep = "pet" | "want" | "how" | "often" | "weight" | "size";
export type PetAnswers = Partial<Record<PetStep, string>>;
type Question = QuizQuestion<PetSlug>;
type Form = "chew" | "treat" | "scoop" | "drops";

/** In the order they are given. `actives`: what a routine must not repeat. */
const ITEMS: Record<
  PetSlug,
  { why: string; actives: string[]; form?: Form; shape?: Shape }
> = {
  "more-good-years": {
    why: "Supports healthy NAD+ levels and cellular energy in senior dogs.*",
    actives: ["NMN", "CoQ10"],
    form: "chew",
    shape: "pouch",
  },
  "golden-years": {
    why: "Supports healthy hips, joints and NAD+ levels.*",
    actives: ["NMN", "Glucosamine"],
    form: "chew",
    shape: "pouch",
  },
  "still-sharp": {
    why: "Supports calm, relaxed behavior and healthy NAD+ levels.*",
    actives: ["NMN", "L-Theanine", "Chamomile"],
    form: "chew",
    shape: "pouch",
  },
  "shine-on": {
    why: "Supports healthy skin, a shiny coat and healthy NAD+ levels.*",
    actives: ["NMN", "Zinc", "Biotin"],
    form: "chew",
    shape: "pouch",
  },
  "good-days": {
    why: "A daily reward that supports healthy NAD+ levels and healthy aging. For adult dogs.*",
    actives: ["NMN"],
    form: "treat",
    shape: "pouch",
  },
  "second-wind": {
    why: "Supports healthy NAD+ levels and vitality, mixed into any meal.*",
    actives: ["NMN", "Turmeric"],
    form: "scoop",
    shape: "jar",
  },
  "more-good-years-oil": {
    why: "Supports vitality and healthy aging.*",
    actives: ["Turmeric", "CoQ10"],
    form: "drops",
  },
  "golden-years-oil": {
    why: "Supports healthy hips, joints and mobility.*",
    actives: ["Turmeric"],
    form: "drops",
  },
  "still-sharp-oil": {
    why: "Supports calm, relaxed behavior.*",
    actives: ["L-Theanine", "Chamomile"],
    form: "drops",
  },
  "shine-on-oil": {
    why: "Supports healthy skin and a shiny coat.*",
    actives: ["Zinc", "Biotin"],
    form: "drops",
  },
  "high-jump": {
    why: "Supports healthy joints and mobility.*",
    actives: ["Glucosamine"],
  },
  "purr-mode": {
    why: "Supports calm, relaxed behavior.*",
    actives: ["L-Theanine"],
  },
  "long-stride": {
    why: "Supports healthy joints and easy movement.*",
    actives: ["Glucosamine", "Turmeric"],
    shape: "jar",
  },
  "solid-ground": {
    why: "Supports strong hooves, a healthy coat and mane.*",
    actives: ["Zinc", "Biotin"],
    shape: "jar",
  },
};
export const PET_SLUGS = Object.keys(ITEMS) as PetSlug[];

export const clash = (a: PetSlug, b: PetSlug) =>
  ITEMS[a].actives.some((active) => ITEMS[b].actives.includes(active));

// Daily amount for each weight, and how many servings of the pack it uses.
const WEIGHTS = ["20", "50", "90", "over"];
const AMOUNTS: Record<Form, [amount: string, servings: number][]> = {
  chew: [
    ["1 soft chew a day", 1],
    ["2 soft chews a day", 2],
    ["3 soft chews a day", 3],
    ["4 soft chews a day", 4],
  ],
  treat: [
    ["1 treat a day", 1],
    ["2 treats a day", 2],
    ["3 treats a day", 3],
    ["4 treats a day", 4],
  ],
  scoop: [
    ["1 scoop in food, daily", 1],
    ["2 scoops in food, daily", 2],
    ["3 scoops in food, daily", 3],
    ["4 scoops in food, daily", 4],
  ],
  // 0.5 mL per 20 lbs, never above 2 mL a day.
  drops: [
    ["0.5 mL on food, daily", 1],
    ["1 mL on food, daily", 2],
    ["1.5 to 2 mL on food, daily", 4],
    ["2 mL on food, daily", 4],
  ],
};

// pet > want > how. A plain slug means the "how" question is not needed.
type Pick = PetSlug | Partial<Record<Form, PetSlug>>;
const PICK: Record<string, Record<string, Pick>> = {
  dog: {
    joints: { chew: "golden-years", drops: "golden-years-oil" },
    aging: {
      chew: "more-good-years",
      scoop: "second-wind",
      drops: "more-good-years-oil",
    },
    calm: { chew: "still-sharp", drops: "still-sharp-oil" },
    coat: { chew: "shine-on", drops: "shine-on-oil" },
    treat: "good-days",
  },
  cat: { joints: "high-jump", calm: "purr-mode" },
  horse: { joints: "long-stride", hooves: "solid-ground" },
};

// Second and third products, in order. They never repeat an active.
const WITH: Record<PetSlug, PetSlug[]> = {
  "golden-years": ["golden-years-oil", "shine-on-oil"],
  "golden-years-oil": ["golden-years", "shine-on-oil"],
  "more-good-years": ["golden-years-oil", "shine-on-oil"],
  "more-good-years-oil": ["golden-years", "shine-on-oil"],
  "second-wind": ["shine-on-oil", "still-sharp-oil"],
  "still-sharp": ["shine-on-oil", "more-good-years-oil"],
  "still-sharp-oil": ["good-days", "shine-on-oil"],
  "shine-on": ["golden-years-oil", "still-sharp-oil"],
  "shine-on-oil": ["good-days", "golden-years-oil"],
  "good-days": ["shine-on-oil", "golden-years-oil"],
  "high-jump": ["purr-mode"],
  "purr-mode": ["high-jump"],
  "long-stride": ["solid-ground"],
  "solid-ground": ["long-stride"],
};

const option = (
  value: string,
  label: string,
  text: string,
  pack?: PetSlug
): QuizOption<PetSlug> => ({ value, label, text, pack });

const PETS: Question = {
  title: "Who is it for?",
  hint: "Have more than one? Take the quiz once for each.",
  options: [
    option("dog", "My dog", "Chews, treats, powder or drops", "golden-years"),
    option("cat", "My cat", "Drops you mix into food", "purr-mode"),
    option("horse", "My horse", "A scoop on daily feed", "long-stride"),
  ],
};

const WANT: Record<string, Question> = {
  dog: {
    title: "What does your dog need most?",
    hint: "Pick the one that matters most right now.",
    options: [
      option(
        "joints",
        "Hips and joints",
        "For walks, stairs and getting up*",
        "golden-years"
      ),
      option(
        "aging",
        "Getting older well",
        "Daily support for senior dogs*",
        "more-good-years"
      ),
      option(
        "calm",
        "Staying calm",
        "For relaxed days at home and away*",
        "still-sharp"
      ),
      option(
        "coat",
        "Skin and coat",
        "Healthy skin and a shiny coat*",
        "shine-on"
      ),
      option(
        "treat",
        "Just a good daily treat",
        "A small reward for adult dogs",
        "good-days"
      ),
    ],
  },
  cat: {
    title: "What does your cat need most?",
    hint: "Pick the one that matters most right now.",
    options: [
      option("joints", "Joints", "For jumping and climbing*", "high-jump"),
      option("calm", "Staying calm", "For a more relaxed cat*", "purr-mode"),
    ],
  },
  horse: {
    title: "What does your horse need most?",
    hint: "Pick the one that matters most right now.",
    options: [
      option("joints", "Joints", "For easy movement*", "long-stride"),
      option(
        "hooves",
        "Hooves, coat and mane",
        "For strong hooves*",
        "solid-ground"
      ),
    ],
  },
};

const FORMS: Record<string, [label: string, text: string]> = {
  chew: ["Soft chews", "From your hand, like a snack"],
  scoop: ["Powder", "Mixed into wet or dry food"],
  drops: ["Drops", "On food, good for picky eaters"],
};

const OFTEN: Question = {
  title: "When does your cat get stressed?",
  hint: "This changes how much to give and when.",
  options: [
    option("daily", "Most days", "Noise, other pets or changes at home"),
    option("event", "Only now and then", "Vet visits, trips or guests"),
  ],
};

const WEIGHT: Question = {
  title: "How much does your dog weigh?",
  hint: "We use it for the daily amount. A good guess is fine.",
  options: [
    option("20", "Up to 20 lbs", "Up to 9 kg, like a Chihuahua or a Shih Tzu"),
    option("50", "21 to 50 lbs", "10 to 23 kg, like a Beagle or a Cocker"),
    option("90", "51 to 90 lbs", "23 to 41 kg, like a Labrador or a Boxer"),
    option("over", "Over 90 lbs", "Over 41 kg, like a Great Dane or a Mastiff"),
  ],
};

const wanted = (answers: PetAnswers): Pick | undefined =>
  PICK[answers.pet ?? ""]?.[answers.want ?? ""];

function mainPick(answers: PetAnswers): PetSlug | undefined {
  const pick = wanted(answers);
  return typeof pick === "string" ? pick : pick?.[answers.how as Form];
}

export const toPetProducts = (catalog: Product[]) =>
  pickProducts(catalog, ITEMS);

/** The questions for this animal, in order. */
export function petSteps(answers: PetAnswers): PetStep[] {
  if (answers.pet === "horse") return ["pet", "want", "size"];
  if (answers.pet === "cat")
    return answers.want === "calm"
      ? ["pet", "want", "often", "size"]
      : ["pet", "want", "size"];
  const skipHow = typeof wanted(answers) === "string";
  return [
    "pet",
    "want",
    ...(skipHow ? [] : ["how" as const]),
    "weight",
    "size",
  ];
}

/** Every product worth suggesting, best first, limited to what is on sale. */
function ranked(answers: PetAnswers, products: QuizProducts): PetSlug[] {
  const main = mainPick(answers);
  if (!main) return [];
  return [main, ...WITH[main]].filter((slug) => products[slug]);
}

/** The first `size` products, in the order they are given. */
export function petRoutine(
  answers: PetAnswers,
  products: QuizProducts,
  size = Number(answers.size)
): PetSlug[] {
  return ranked(answers, products)
    .slice(0, size)
    .sort((a, b) => PET_SLUGS.indexOf(a) - PET_SLUGS.indexOf(b));
}

/** Only what can be given together with the routine. Can be empty. */
export function petAlternatives(
  answers: PetAnswers,
  products: QuizProducts
): PetSlug[] {
  const routine = petRoutine(answers, products);
  const pool: PetSlug[] = [
    ...ranked(answers, products),
    ...(answers.pet === "dog"
      ? (["good-days", "still-sharp-oil", "golden-years-oil"] as const)
      : []),
  ];
  return [...new Set(pool)]
    .filter(
      (slug) =>
        products[slug] &&
        !routine.includes(slug) &&
        !routine.some((other) => clash(slug, other))
    )
    .slice(0, 2);
}

export function petQuestion(
  step: PetStep,
  answers: PetAnswers,
  products: QuizProducts
): Question {
  if (step === "pet") return PETS;
  if (step === "want") return WANT[answers.pet ?? ""] ?? WANT.dog;
  if (step === "often") return OFTEN;
  if (step === "weight") return WEIGHT;
  if (step === "how") {
    const forms = wanted(answers);
    return {
      title: "What is easiest for your dog?",
      hint: "Pick the one your dog would really take every day.",
      options: Object.entries(typeof forms === "object" ? forms : {}).map(
        ([form, slug]) => option(form, ...FORMS[form], slug)
      ),
    };
  }
  return sizeQuestion(ranked(answers, products), products, (size) =>
    petRoutine(answers, products, size)
  );
}

const lasts = (pack: string, days: number) =>
  `One ${pack} lasts about ${Math.floor(days)} days.`;

/** The amount on the label for this animal, and how long one pack lasts. */
function serving(
  slug: PetSlug,
  answers: PetAnswers,
  products: QuizProducts
): { when: string; note?: string } {
  const servings = products[slug]?.servings ?? 0;
  const { form } = ITEMS[slug];
  if (form) {
    const [when, daily] =
      AMOUNTS[form][WEIGHTS.indexOf(answers.weight ?? "20")];
    const pack = { chew: "bag", treat: "bag", scoop: "tub", drops: "bottle" };
    return { when, note: lasts(pack[form], servings / daily) };
  }
  if (slug === "high-jump")
    return {
      when: "0.5 mL on wet food, daily",
      note: `For cats from 7 to 13 lbs. ${lasts("bottle", servings)}`,
    };
  if (slug === "purr-mode")
    return answers.often === "event"
      ? { when: "1 mL, 1 to 2 hours before" }
      : { when: "0.5 mL on food, daily", note: lasts("bottle", servings) };
  return {
    when: "1 scoop on feed, daily",
    note: `For an adult horse of about 1,100 lbs. ${
      slug === "long-stride" ? "After 6 to 8 weeks, half a scoop a day. " : ""
    }${lasts("bucket", servings)}`,
  };
}

const START = [
  {
    screen: "start",
    src: "/heroes/pet-golden-portrait.webp",
    position: "50% 60%",
  },
  { screen: "pet", src: "/heroes/pet-beagle-cat.webp", position: "45% 50%" },
];
const PHOTOS: Record<string, typeof START> = {
  dog: [
    { screen: "want", src: "/products/golden-years-6.webp", position: "50%" },
    { screen: "how", src: "/products/second-wind-6.webp", position: "50%" },
    { screen: "weight", src: "/products/good-days-6.webp", position: "40%" },
    { screen: "size", src: "/products/still-sharp-6.webp", position: "50%" },
  ],
  cat: [
    { screen: "want", src: "/products/high-jump-6.webp", position: "50%" },
    { screen: "often", src: "/products/purr-mode-6.webp", position: "50%" },
    {
      screen: "size",
      src: "/heroes/pet-purr-portrait.webp",
      position: "50% 70%",
    },
  ],
  horse: [
    { screen: "want", src: "/products/long-stride-6.webp", position: "50%" },
    { screen: "size", src: "/products/solid-ground-6.webp", position: "50%" },
  ],
};

export const PET_QUIZ: RoutineQuiz = {
  line: "pet",
  start: {
    title: "Find your pet’s daily routine",
    lead: "A few quick questions, then what to give and how much.",
  },
  advice:
    "Talk to your veterinarian before starting any supplement, especially if your animal is very young, pregnant, nursing or taking medication.",
  quiet: ["size"],
  photos: ({ pet }) => [...START, ...(PHOTOS[pet ?? ""] ?? [])],
  owner: ({ pet }) => `Your ${pet}’s`,
  steps: petSteps,
  question: petQuestion,
  routine: petRoutine,
  alternatives: petAlternatives,
  item: (slug: PetSlug, answers, products) => ({
    why: ITEMS[slug].why,
    ...serving(slug, answers, products),
  }),
};

export const missingPetStep = (answers: PetAnswers, products: QuizProducts) =>
  firstMissing(PET_QUIZ, answers, products) as PetStep | undefined;

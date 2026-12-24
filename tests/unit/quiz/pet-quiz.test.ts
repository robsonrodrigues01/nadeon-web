import { describe, expect, it } from "vitest";
import { getAllProducts } from "@/data/products";
import {
  clash,
  missingPetStep,
  PET_QUIZ,
  PET_SLUGS,
  petAlternatives,
  petQuestion,
  petRoutine,
  petSteps,
  toPetProducts,
  type PetAnswers,
} from "@/lib/quiz/pet";

const catalog = getAllProducts();
const products = toPetProducts(catalog);

/** Every path through the quiz, up to the result. */
function paths(answers: PetAnswers = {}): PetAnswers[] {
  const step = missingPetStep(answers, products);
  if (!step) return [answers];
  return petQuestion(step, answers, products).options.flatMap((option) =>
    paths({ ...answers, [step]: option.value })
  );
}
const all = paths();
const dog = { pet: "dog", want: "joints", how: "chew", size: "1" };
const when = (slug: string, answers: PetAnswers) =>
  PET_QUIZ.item(slug, answers, products);

describe("Pet quiz recommendations", () => {
  it("finds every pet product of the catalog, and only those", () => {
    const pet = catalog.filter((p) => p.line === "pet").map((p) => p.slug);
    expect([...PET_SLUGS].sort()).toEqual(pet.sort());
    expect(Object.keys(products).sort()).toEqual(pet);
  });

  it("gives every path what it asked for, safe to give together", () => {
    expect(all.length).toBeGreaterThan(50);
    for (const answers of all) {
      const routine = petRoutine(answers, products);
      const others = petAlternatives(answers, products);
      const label = JSON.stringify(answers);
      expect(routine, label).toHaveLength(Number(answers.size));
      expect(petSteps(answers).length).toBeLessThanOrEqual(5);
      for (const slug of [...routine, ...others]) {
        expect(catalog.find((p) => p.slug === slug)!.species, label).toBe(
          answers.pet
        );
        const rest = routine.filter((other) => other !== slug);
        expect(
          rest.some((other) => clash(slug, other)),
          label
        ).toBe(false);
      }
      expect(others.filter((slug) => routine.includes(slug))).toEqual([]);
    }
  });

  it("can recommend every product", () => {
    const seen = new Set(all.flatMap((a) => petRoutine(a, products)));
    expect([...seen].sort()).toEqual([...PET_SLUGS].sort());
  });

  it("follows the amounts on the labels", () => {
    const at = (slug: string, weight: string) =>
      when(slug, { ...dog, weight }).when;
    expect(at("golden-years", "20")).toBe("1 soft chew a day");
    expect(at("golden-years", "over")).toBe("4 soft chews a day");
    expect(at("second-wind", "90")).toBe("3 scoops in food, daily");
    expect(at("shine-on-oil", "50")).toBe("1 mL on food, daily");
    expect(at("shine-on-oil", "over")).toBe("2 mL on food, daily");
    expect(when("purr-mode", { pet: "cat", often: "event" }).when).toBe(
      "1 mL, 1 to 2 hours before"
    );
    expect(when("golden-years", { ...dog, weight: "50" }).note).toBe(
      "One bag lasts about 15 days."
    );
  });

  it("asks again only for what a changed answer voids", () => {
    const answers = { ...dog, weight: "50" };
    expect(missingPetStep(answers, products)).toBeUndefined();
    expect(missingPetStep({ ...answers, want: "treat" }, products)).toBe(
      undefined
    );
    expect(missingPetStep({ ...answers, pet: "cat", want: "calm" }, products))
      // A cat with stress needs to say how often.
      .toBe("often");
  });

  it("works when a product leaves the catalog", () => {
    const rest = { ...products };
    delete rest["golden-years-oil"];
    expect(petRoutine({ ...dog, weight: "50" }, rest, 3)).toEqual([
      "golden-years",
      "shine-on-oil",
    ]);
  });
});

import { describe, expect, it } from "vitest";
import { getAllProducts } from "@/data/products";
import {
  HUMAN_SLUGS,
  humanAlternatives,
  humanQuestion,
  humanRoutine,
  humanSteps,
  missingStep,
  toQuizProducts,
  type HumanAnswers,
} from "@/lib/quiz/human";

const catalog = getAllProducts();
const products = toQuizProducts(catalog);

/** Every path through the quiz, up to the result. */
function paths(answers: HumanAnswers = {}): HumanAnswers[] {
  const step = missingStep(answers, products);
  if (!step) return [answers];
  return humanQuestion(step, answers, products).options.flatMap((option) =>
    paths({ ...answers, [step]: option.value })
  );
}
const all = paths();
const first = (answers: HumanAnswers) =>
  humanRoutine({ vitd: "yes", size: "1", ...answers }, products)[0];

describe("Human quiz recommendations", () => {
  it("finds every quiz product in the catalog", () => {
    expect(Object.keys(products).sort()).toEqual([...HUMAN_SLUGS].sort());
  });

  it("gives every path the number of products it asked for", () => {
    expect(all.length).toBeGreaterThan(50);
    for (const answers of all) {
      const routine = humanRoutine(answers, products);
      expect(routine).toHaveLength(Number(answers.size));
      expect(new Set(routine).size).toBe(routine.length);
      expect(humanSteps(answers).length).toBeLessThanOrEqual(5);
      const others = humanAlternatives(answers, products);
      expect(others.length).toBeGreaterThan(0);
      expect(others.filter((slug) => routine.includes(slug))).toEqual([]);
    }
  });

  it("can recommend every product", () => {
    const seen = new Set(all.flatMap((a) => humanRoutine(a, products)));
    expect([...seen].sort()).toEqual([...HUMAN_SLUGS].sort());
  });

  it("never repeats NMN, NAD+ or resveratrol between supplements", () => {
    for (const answers of all) {
      const actives = humanRoutine(answers, products)
        .map((slug) => catalog.find((p) => p.slug === slug)!)
        .filter((product) => product.format !== "Topicals")
        .flatMap((product) => {
          const names = product.actives.map((a) => a.name).join(" ");
          return ["NMN", "NAD+", "esveratrol"].filter((n) => names.includes(n));
        });
      expect(new Set(actives).size, JSON.stringify(answers)).toBe(
        actives.length
      );
    }
  });

  it("leaves Daylight out for people who already take vitamin D", () => {
    for (const answers of all.filter((a) => a.vitd === "yes"))
      expect([
        ...humanRoutine(answers, products),
        ...humanAlternatives(answers, products),
      ]).not.toContain("daylight");
  });

  it("respects the format the person prefers", () => {
    const energy = { goal: "energy", want: "am" };
    expect(first({ ...energy, how: "caps" })).toBe("biohack");
    expect(first({ ...energy, how: "powder" })).toBe("biohack-powder");
    expect(first({ ...energy, how: "drops" })).toBe("powerhouse");
    expect(first({ goal: "energy", want: "pm", how: "powder" })).toBe("prime");
    expect(first({ goal: "aging", want: "short" })).toBe("renew");
    expect(first({ goal: "skin", want: "drink" })).toBe("glow");
  });

  it("asks again only for what a changed answer voids", () => {
    const answers = { goal: "energy", want: "am", how: "caps", vitd: "no" };
    expect(missingStep({ ...answers, size: "1" }, products)).toBeUndefined();
    expect(missingStep({ ...answers, size: "1", goal: "skin" }, products)).toBe(
      "want"
    );
  });

  it("works when a product leaves the catalog", () => {
    const rest = { ...products };
    delete rest.renew;
    const answers = { goal: "energy", want: "am", how: "caps", vitd: "yes" };
    expect(humanRoutine(answers, rest, 3)).toEqual(["biohack", "powerhouse"]);
    expect(humanQuestion("size", answers, rest).options).toHaveLength(2);
  });
});

/**
 * @vitest-environment jsdom
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QuizHeader } from "@/components/commerce/quiz/quiz-header";
import { Logo } from "@/components/layout/header/logo";

const tsxFiles = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => join(dir, file));

describe("W7-03 official brand mark", () => {
  it("shows the original symbol in gold for Human and in text color for Pet", () => {
    for (const [line, tone] of [
      ["human", "gold"],
      ["pet", "current"],
    ] as const) {
      const logo = render(<Logo variant={line} />).container;
      const quiz = render(<QuizHeader line={line} exitHref="/" />).container;
      for (const container of [logo, quiz])
        expect(
          container.querySelector(`[data-brand-mark="${tone}"]`)
        ).not.toBeNull();
    }
    expect(existsSync("public/brand/nadeon-mark.svg")).toBe(true);
  });

  it("leaves no hand-drawn two-circle logo in the code", () => {
    const drawn = [...tsxFiles("app"), ...tsxFiles("components")].filter(
      (file) =>
        /<circle\s+cx="16"\s+cy="16"\s+r="7"/.test(readFileSync(file, "utf8"))
    );
    expect(drawn).toEqual([]);
  });
});

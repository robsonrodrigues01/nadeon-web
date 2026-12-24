import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QuizHeaderBar } from "@/components/commerce/routine-quiz/quiz-header-bar";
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
      for (const element of [
        <Logo key="logo" variant={line} />,
        <QuizHeaderBar key="quiz" line={line} />,
      ])
        expect(renderToString(element)).toContain(`data-brand-mark="${tone}"`);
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

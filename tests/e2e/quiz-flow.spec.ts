import process from "node:process";
import { test, expect, type Page } from "@playwright/test";

// Guard suite execution so Vitest skips execution without throwing Playwright runner errors.
if (!process.env.VITEST) {
  test.describe("Quiz Flow (Human & Pet to Result)", () => {
    test("completes the human routine quiz from start to personalized result", async ({
      page,
    }: {
      page: Page;
    }) => {
      await page.goto("/human/quiz");

      // Verify quiz start screen
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      // Start quiz
      const startButton = page.getByRole("button", {
        name: /start the quiz/i,
      });
      await expect(startButton).toBeVisible();
      await startButton.click();

      // A click picks the answer and opens the next question
      for (const answer of [
        /^More energy/,
        /^In the morning/,
        /^Powder/,
        /^Yes/,
        /^One/,
      ]) {
        await page.getByRole("radio", { name: answer }).click();
      }

      await expect(
        page.getByRole("heading", {
          level: 1,
          name: "Your routine: BioHack Powder",
        })
      ).toBeVisible({ timeout: 10000 });
      await expect(
        page.getByRole("button", { name: /retake the quiz/i })
      ).toBeVisible();
    });

    test("completes the pet quiz for a dog", async ({
      page,
    }: {
      page: Page;
    }) => {
      await page.goto("/pet/quiz");
      await page.getByRole("button", { name: /start the quiz/i }).click();
      for (const answer of [
        /^My dog/,
        /^Hips and joints/,
        /^Soft chews/,
        /^51 to 90 lbs/,
        /^One/,
      ]) {
        await page.getByRole("radio", { name: answer }).click();
      }

      await expect(
        page.getByRole("heading", {
          level: 1,
          name: "Your dog’s routine: Golden Years",
        })
      ).toBeVisible({ timeout: 10000 });
      await expect(page.getByText("3 soft chews a day")).toBeVisible();
      await expect(page.getByText(/for animal use only/i)).toBeVisible();
    });
  });
}

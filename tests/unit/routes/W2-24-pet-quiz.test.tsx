// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import PetQuizPage, { metadata } from "@/app/(pet-quiz)/pet/quiz/page";
import { getAllProducts } from "@/data/products";
import { toPetProducts } from "@/lib/quiz/pet";
import { cartProvider } from "@/lib/providers/client";

vi.mock("@/lib/providers/client", () => ({
  cartProvider: { addLines: vi.fn().mockResolvedValue({}) },
}));

const products = toPetProducts(getAllProducts());
async function answer(...names: RegExp[]) {
  render(await PetQuizPage());
  fireEvent.click(screen.getByRole("button", { name: /start the quiz/i }));
  for (const name of names) {
    fireEvent.click(screen.getByRole("radio", { name }));
    fireEvent.click(
      screen.getByRole("button", { name: /^(continue|see my routine)/i })
    );
  }
}

describe("Route /pet/quiz (W2-24)", () => {
  afterEach(() => cleanup());

  it("sets the canonical and speaks of the three animals", () => {
    expect(metadata.alternates?.canonical).toContain("/pet/quiz");
    expect(metadata.description).toMatch(/dog, cat or horse/);
  });

  it("shows the start screen and the animal-use notice", async () => {
    await answer();
    expect(screen.getByRole("group", { name: "Who is it for?" })).toBeTruthy();
    expect(
      screen.getByRole("complementary", { name: "Pet regulatory information" })
    ).toBeTruthy();
    expect(screen.getByText(/For animal use only/)).toBeTruthy();
  });

  it("goes from a dog to a dosed, priced routine and adds it to the cart", async () => {
    await answer(
      /^My dog/,
      /^Hips and joints/,
      /^Soft chews/,
      /^51 to 90 lbs/,
      /^Two/
    );
    const result = within(screen.getByTestId("quiz-result-pet"));
    const title = result.getByRole("heading", { level: 1 });
    expect(title.textContent).toBe(
      "Your dog’s routine: Golden Years + Golden Years Oil"
    );
    expect(document.activeElement).toBe(title);
    expect(result.getByText("3 soft chews a day")).toBeTruthy();
    expect(result.getByText("One bag lasts about 10 days.")).toBeTruthy();
    expect(screen.getByText(/talk to your veterinarian/i)).toBeTruthy();

    fireEvent.click(
      result.getByRole("button", { name: "Add routine to cart" })
    );
    await screen.findByText("Added your routine to cart");
    expect(cartProvider.addLines).toHaveBeenCalledWith([
      { variantId: products["golden-years"]!.variantId, quantity: 1 },
      { variantId: products["golden-years-oil"]!.variantId, quantity: 1 },
    ]);
  });

  it("asks a cat owner about stress and hides an empty suggestion list", async () => {
    await answer(/^My cat/, /^Staying calm/, /^Only now and then/, /^Two/);
    expect(screen.getByText("1 mL, 1 to 2 hours before")).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: "Also a good fit" })
    ).toBeNull();
  });
});

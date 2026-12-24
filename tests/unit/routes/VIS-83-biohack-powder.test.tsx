// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ProductPage from "@/app/(human)/human/products/[slug]/page";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  useRouter: () => ({ push: vi.fn() }),
}));
afterEach(cleanup);

const open = async (slug: string) =>
  render(await ProductPage({ params: Promise.resolve({ slug }) }));

it("shows the powder's own dose and no subscription", async () => {
  await open("biohack-powder");
  expect(
    screen.getByText("Take 1 scoop (500 mg) once daily in water or juice")
  ).toBeTruthy();
  expect(screen.queryByText(/2 capsules|vegan capsule/i)).toBeNull();
  expect(
    screen.queryByRole("button", { name: /open the capsule|subscribe/i })
  ).toBeNull();
  expect(
    screen.getByRole("button", { name: /different from the capsules/i })
  ).toBeTruthy();
  expect(screen.queryByRole("radio", { name: /subscribe/i })).toBeNull();
  expect(
    screen.getByRole<HTMLInputElement>("radio", { name: /one-time/i }).checked
  ).toBe(true);
});

it("keeps the capsules page as it was", async () => {
  await open("biohack");
  expect(screen.getByText("Take 2 capsules daily")).toBeTruthy();
  expect(screen.getByRole("radio", { name: /subscribe/i })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: /open the capsule/i })
  ).toBeTruthy();
});

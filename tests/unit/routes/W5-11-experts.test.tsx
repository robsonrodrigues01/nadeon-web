// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ExpertsPage from "@/app/(shared)/experts/page";

const { contentProviderMock } = vi.hoisted(() => ({
  contentProviderMock: {
    getExpertsPage: vi.fn(),
    listExperts: vi.fn(),
    getExpertReviewProcess: vi.fn(),
  },
}));

vi.mock("@/lib/providers", () => ({ contentProvider: contentProviderMock }));

afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  contentProviderMock.getExpertsPage.mockResolvedValue({
    eyebrow: "OUR EXPERTS",
    title: "The people behind the formulas",
    description:
      "Our advisors will be listed here, with names and photos, once each one is confirmed.",
    humanSection: "Human advisors",
    humanDescription:
      "Advisors for our human formulas will be listed here once confirmed.",
    petSection: "Pet advisors",
    petDescription:
      "Advisors for our dog, cat and horse formulas will be listed here once confirmed.",
    clinicSection: "Partner veterinarians",
    clinicDescription:
      "Partner veterinarians will be listed here once confirmed.",
  });
  contentProviderMock.listExperts.mockResolvedValue([]);
  contentProviderMock.getExpertReviewProcess.mockResolvedValue([]);
});

describe("W5-11 /experts", () => {
  it("renders the board sections without inventing people or linking to missing routes", async () => {
    render(await ExpertsPage());
    expect(screen.getByLabelText("Store Announcement")).toBeTruthy();
    expect(screen.getByLabelText("Trust highlights")).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "The people behind the formulas",
      })
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Human advisors" })
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Pet advisors" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Partner veterinarians" })
    ).toBeTruthy();
    expect(screen.getByRole("main").textContent).not.toMatch(
      /To be confirmed/i
    );
    expect(screen.getByRole("main").querySelector("img")).toBeNull();
    expect(
      screen.getByRole("link", { name: "See lab results" }).getAttribute("href")
    ).toBe("/lab-results");
    expect(
      screen
        .getByRole("link", { name: "Read the science" })
        .getAttribute("href")
    ).toBe("/science");
    expect(
      screen.queryByRole("link", { name: /Nadeon for Professionals/i })
    ).toBeNull();
    expect(document.body.textContent).not.toMatch(
      /\(example\)|Name, MD|Name, PhD|Name, DVM|placeholder/i
    );
    expect(contentProviderMock.getExpertsPage).toHaveBeenCalledOnce();
    expect(contentProviderMock.listExperts).toHaveBeenCalledTimes(2);
    expect(contentProviderMock.listExperts).toHaveBeenNthCalledWith(1, "human");
    expect(contentProviderMock.listExperts).toHaveBeenNthCalledWith(2, "pet");
    expect(contentProviderMock.getExpertReviewProcess).toHaveBeenCalledOnce();
  });
});

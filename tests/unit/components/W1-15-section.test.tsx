// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import W1_15Section from "@/app/(shared)/dev/kit/sections/W1-15";

describe("W1-15 Dev Kit Section", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders showcase section with the Pet line", async () => {
    const jsx = await W1_15Section();
    render(jsx);

    // Section container
    const section = screen.getByRole("region", {
      name: /quiz engine & routine builder/i,
    });
    expect(section).toBeTruthy();
    expect(section.getAttribute("id")).toBe("w1-15-showcase");

    // Headings
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /quiz engine & routine builder/i,
      })
    ).toBeTruthy();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: /dog, cat & horse longevity plan quiz/i,
      })
    ).toBeTruthy();

    // Pet theme boundary
    const petBlock = document.querySelector('[data-theme="pet"]');
    expect(petBlock).toBeTruthy();
  });
});

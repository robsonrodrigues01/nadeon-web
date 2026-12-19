/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import EntrancePage from "@/app/(shared)/page";

afterEach(cleanup);

describe("W3-56 home landmark", () => {
  it("offers both destinations directly in the main landmark", () => {
    render(<EntrancePage />);
    const main = within(screen.getByRole("main"));
    expect(
      main.getAllByRole("link").map((link) => link.getAttribute("href"))
    ).toEqual(["/human", "/pet"]);
  });
});

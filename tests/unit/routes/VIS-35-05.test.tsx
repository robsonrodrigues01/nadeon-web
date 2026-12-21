// @vitest-environment jsdom
import { expect, it } from "vitest";
import { render, within } from "@testing-library/react";
import HumanPage from "@/app/(human)/human/page";

it("offers the mobile subscription photo and keeps the schedule and action together", async () => {
  const page = render(await HumanPage());
  const banner = page.getByRole("region", { name: /subscribe & save/i });
  const mobile = banner.querySelector("picture source[media]");
  expect(mobile?.getAttribute("srcset")).toContain("human-subscribe-m.webp");
  expect(within(banner).getByText(/get deliveries every/i)).toBeDefined();
  expect(
    within(banner)
      .getByRole("link", { name: /start a subscription/i })
      .getAttribute("href")
  ).toBe("/human/subscribe");
  page.unmount();
});

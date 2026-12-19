// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { usePathname } from "next/navigation";
import SharedLayout from "@/app/(shared)/layout";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));
vi.mock("@/components/layout/measurement-scripts", () => ({
  MeasurementScripts: () => <span>Tracking</span>,
}));
vi.mock("@/components/layout/cookie-banner", () => ({
  CookieBanner: () => <span>Consent</span>,
}));

it("omits consent and measurement only on the entrance", () => {
  vi.mocked(usePathname).mockReturnValue("/");
  const { container, rerender, unmount } = render(
    <SharedLayout>Entrance</SharedLayout>
  );
  expect(container.textContent).toBe("Entrance");
  vi.mocked(usePathname).mockReturnValue("/journal");
  rerender(<SharedLayout>Journal</SharedLayout>);
  expect(container.textContent).toContain("Tracking");
  expect(container.textContent).toContain("Consent");
  unmount();
});

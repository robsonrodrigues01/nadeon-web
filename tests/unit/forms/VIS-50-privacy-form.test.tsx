// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { sendPrivacyRequest } = vi.hoisted(() => ({
  sendPrivacyRequest: vi.fn(),
}));
vi.mock("@/lib/providers", () => ({ formsProvider: { sendPrivacyRequest } }));

import { DoNotSellContent } from "@/app/(shared)/legal/do-not-sell/_components/do-not-sell-content";
import { HONEYPOT_NAME } from "@/lib/forms/honeypot";

const field = (label: string) =>
  screen.getByLabelText<HTMLInputElement>(label, { exact: true });
const choose = (name: RegExp) =>
  userEvent.click(screen.getByRole("radio", { name }));
const submit = () =>
  userEvent.click(screen.getByRole("button", { name: "Submit request" }));

async function confirmationText() {
  const heading = await screen.findByRole("heading", {
    name: "Request received",
  });
  expect(document.activeElement).toBe(heading);
  return screen.getByTestId("privacy-confirmation").textContent!;
}

async function fillEverything() {
  await userEvent.selectOptions(field("State of residence"), "CA");
  await userEvent.type(field("First name"), "Ana");
  await userEvent.type(field("Last name"), "Prado");
  await userEvent.type(field("Email"), "ana@example.com");
  await userEvent.click(screen.getByRole("checkbox"));
}

describe("VIS-50 privacy request form", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    sendPrivacyRequest.mockReset();
    sendPrivacyRequest.mockResolvedValue({ success: true, id: "web-TEST" });
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("takes do not sell with the email alone and shows no verification", async () => {
    render(<DoNotSellContent live />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    await userEvent.type(field("Email"), "ana@example.com");
    await submit();

    const text = await confirmationText();
    expect(text).toContain("web-TEST");
    expect(text).toContain("within 10 days");
    expect(text).toContain("within 5 business days");
    expect(text).not.toMatch(/verify|to be confirmed/i);
  });

  it("sends a correction as its own type and promises 30 days", async () => {
    render(<DoNotSellContent live />);
    await choose(/^correct my/i);
    await userEvent.type(field("What should we correct?"), "My last name");
    await fillEverything();
    await submit();

    const text = await confirmationText();
    expect(text).toContain("Verify");
    expect(text).toContain("within 30 days");
    expect(sendPrivacyRequest.mock.lastCall![0]).toMatchObject({
      requestType: "correct",
      details: expect.stringContaining("Correction: My last name"),
    });
  });

  it("keeps the text and shows the support address when storing fails", async () => {
    sendPrivacyRequest.mockRejectedValue(new Error("down"));
    render(<DoNotSellContent live />);
    await choose(/^delete my/i);
    await fillEverything();
    await submit();

    await screen.findByText(/unable to submit request/i);
    const status = screen.getByRole("status");
    expect(status.querySelector("a")!.getAttribute("href")).toBe(
      "mailto:support@nadeonlabs.com"
    );
    expect(field("First name").value).toBe("Ana");
    expect(field("State of residence").value).toBe("CA");
    expect(field("Email").value).toBe("ana@example.com");
  });

  it("confirms a second request too", async () => {
    render(<DoNotSellContent live />);
    for (const id of ["web-ONE", "web-TWO"]) {
      sendPrivacyRequest.mockResolvedValueOnce({ success: true, id });
      await userEvent.type(field("Email"), "ana@example.com");
      await submit();
      expect(await confirmationText()).toContain(id);
      await userEvent.click(
        screen.getByRole("button", { name: "Submit another request" })
      );
    }
  });

  it("promises no deadline while forms are switched off", async () => {
    const { container } = render(<DoNotSellContent live={false} />);
    expect(container.textContent).not.toMatch(/\d+ (business )?days/);
    await userEvent.type(field("Email"), "ana@example.com");
    await submit();
    expect(await confirmationText()).not.toMatch(/\d+ (business )?days/);
  });

  it("keeps the honeypot away from people and passes on what a robot typed", async () => {
    const { container } = render(<DoNotSellContent live />);
    const trap = container.querySelector<HTMLInputElement>(
      `[name="${HONEYPOT_NAME}"]`
    )!;
    expect(trap.closest("[hidden]")).not.toBeNull();
    trap.value = "buy now";
    await userEvent.type(field("Email"), "ana@example.com");
    await submit();
    await confirmationText();
    expect(sendPrivacyRequest.mock.lastCall![0].honeypot).toBe("buy now");
  });
});

// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { sendContact } = vi.hoisted(() => ({ sendContact: vi.fn() }));
vi.mock("@/lib/providers", () => ({
  formsProvider: { sendContact },
  accountProvider: {},
}));

import { ContactForm } from "@/app/(shared)/help/_components/contact-form";
import { AccessibilityContent } from "@/app/(shared)/legal/accessibility/_components/accessibility-content";
import { FeedbackForm } from "@/app/(shared)/legal/accessibility/_components/feedback-form";

const field = (label: string) =>
  screen.getByLabelText<HTMLInputElement>(label, { exact: true });

async function fillContact() {
  const user = userEvent.setup();
  await user.type(field("Name"), "Ana Prado");
  await user.type(field("Email"), "ana@example.com");
  await user.type(field("Order number (optional)"), "NL-100234");
  await user.selectOptions(field("Topic"), "Pets");
  await user.type(field("Message"), "My jar arrived open.");
  await user.click(screen.getByRole("button", { name: "Send message" }));
}

describe("VIS-46 forms on screen", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps the contact text and shows the support address when storing fails", async () => {
    sendContact.mockRejectedValue(new Error("down"));
    render(<ContactForm topics={["Products", "Pets"]} />);
    await fillContact();

    const link = await screen.findByRole("link", {
      name: "support@nadeonlabs.com",
    });
    expect(link.getAttribute("href")).toBe("mailto:support@nadeonlabs.com");
    expect(screen.getByRole("status").contains(link)).toBe(true);
    expect(field("Name").value).toBe("Ana Prado");
    expect(field("Email").value).toBe("ana@example.com");
    expect(field("Order number (optional)").value).toBe("NL-100234");
    expect(field("Topic").value).toBe("Pets");
    expect(field("Message").value).toBe("My jar arrived open.");
  });

  it("clears the contact form once the message is stored", async () => {
    sendContact.mockResolvedValue({ success: true, id: "1" });
    render(<ContactForm topics={["Products", "Pets"]} />);
    await fillContact();

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("Message sent.")
    );
    expect(field("Message").value).toBe("");
    expect(field("Topic").value).toBe("");
  });

  it("keeps the accessibility report and shows the support address when storing fails", async () => {
    sendContact.mockRejectedValue(new Error("down"));
    render(<FeedbackForm />);
    const user = userEvent.setup();
    await user.type(field("Name"), "Sam Reader");
    await user.type(field("Email"), "sam@example.com");
    await user.type(field("Describe the issue"), "No focus ring.");
    await user.selectOptions(field("Preferred reply format"), "Phone");
    await user.click(screen.getByRole("button", { name: "Send feedback" }));

    const link = await screen.findByRole("link", {
      name: "support@nadeonlabs.com",
    });
    expect(screen.getByRole("status").contains(link)).toBe(true);
    expect(field("Name").value).toBe("Sam Reader");
    expect(field("Email").value).toBe("sam@example.com");
    expect(field("Describe the issue").value).toBe("No focus ring.");
    expect(field("Preferred reply format").value).toBe("Phone");
  });

  it("lists the support address on the accessibility page", () => {
    render(<AccessibilityContent />);
    expect(
      screen
        .getByRole("link", { name: "support@nadeonlabs.com" })
        .getAttribute("href")
    ).toBe("mailto:support@nadeonlabs.com");
  });
});

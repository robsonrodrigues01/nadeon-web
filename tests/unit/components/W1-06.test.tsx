// @vitest-environment jsdom
import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type MockInstance,
} from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { Newsletter } from "@/components/brand/newsletter";
import * as newsletterActions from "@/components/brand/newsletter/actions";

// A newsletter sai desligada (lib/launch.ts); estes testes cobrem o código com ela ligada.
vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  NEWSLETTER_ENABLED: true,
}));

describe("W1-06 Newsletter Component", () => {
  let subscribeSpy: MockInstance<typeof newsletterActions.subscribeNewsletter>;

  beforeEach(() => {
    subscribeSpy = vi
      .spyOn(newsletterActions, "subscribeNewsletter")
      .mockResolvedValue({ success: true });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe("Semantic HTML and Human Variant", () => {
    it("renders Human variant with semantic heading, label, input, button and legal links", () => {
      render(<Newsletter variant="human" />);

      // Heading
      const heading = screen.getByRole("heading", {
        name: /join the nadeon list/i,
      });
      expect(heading).toBeDefined();

      // Semantic input and associated label
      const input = screen.getByLabelText(/email address/i);
      expect(input).toBeDefined();
      expect(input.tagName).toBe("INPUT");
      expect(input.getAttribute("type")).toBe("email");
      expect(input.getAttribute("placeholder")).toBe("Email address");

      // Semantic submit button
      const button = screen.getByRole("button", { name: /get 10% off/i });
      expect(button).toBeDefined();
      expect(button.getAttribute("type")).toBe("submit");

      // Semantic legal navigation links
      const termsLink = screen.getByRole("link", { name: /terms/i });
      expect(termsLink.getAttribute("href")).toBe("/legal/terms");

      const privacyLink = screen.getByRole("link", { name: /privacy policy/i });
      expect(privacyLink.getAttribute("href")).toBe("/legal/privacy");

      // Subtitle
      expect(
        screen.getByText(/10% off your first order, plus new science/i)
      ).toBeDefined();
    });
  });

  describe("Pet Variant", () => {
    it("renders Pet variant with 'Join the pack' heading", () => {
      render(<Newsletter variant="pet" />);

      const heading = screen.getByRole("heading", { name: /join the pack/i });
      expect(heading).toBeDefined();

      const button = screen.getByRole("button", { name: /get 10% off/i });
      expect(button).toBeDefined();
    });
  });

  describe("Newsletter email validation", () => {
    it("validates on blur and clears the error after a valid edit", async () => {
      render(<Newsletter variant="human" />);

      const input = screen.getByLabelText(/email address/i);
      fireEvent.change(input, { target: { value: "invalid" } });
      fireEvent.blur(input);

      expect(
        await screen.findByText(/please enter a valid email address/i)
      ).toBeDefined();

      fireEvent.change(input, { target: { value: "valid@example.com" } });
      await waitFor(() => {
        expect(
          screen.queryByText(/please enter a valid email address/i)
        ).toBeNull();
      });
    });

    it("displays error when submitting with empty email", async () => {
      render(<Newsletter variant="human" />);

      const button = screen.getByRole("button", { name: /get 10% off/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText(/email address is required/i)).toBeDefined();
      });

      expect(subscribeSpy).not.toHaveBeenCalled();
    });

    it("displays error when submitting invalid email format", async () => {
      render(<Newsletter variant="human" />);

      const input = screen.getByLabelText(/email address/i);
      fireEvent.change(input, { target: { value: "not-an-email" } });

      const button = screen.getByRole("button", { name: /get 10% off/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(
          screen.getByText(/please enter a valid email address/i)
        ).toBeDefined();
      });

      expect(subscribeSpy).not.toHaveBeenCalled();
    });
  });

  describe("Submission through the server action", () => {
    it("submits the Human page form with its source", async () => {
      render(<Newsletter variant="human" />);

      const input = screen.getByLabelText(/email address/i);
      fireEvent.change(input, { target: { value: "human.user@example.com" } });

      const button = screen.getByRole("button", { name: /get 10% off/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(subscribeSpy).toHaveBeenCalledWith(
          "human-page",
          "human.user@example.com",
          { honeypot: undefined, turnstileToken: "" }
        );
      });

      // Shows success message
      await waitFor(() => {
        expect(screen.getByText(/thank you for subscribing/i)).toBeDefined();
      });
    });

    it("submits the Pet page form with its source", async () => {
      render(<Newsletter variant="pet" />);

      const input = screen.getByLabelText(/email address/i);
      fireEvent.change(input, { target: { value: "pet.lover@example.com" } });

      const button = screen.getByRole("button", { name: /get 10% off/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(subscribeSpy).toHaveBeenCalledWith(
          "pet-page",
          "pet.lover@example.com",
          { honeypot: undefined, turnstileToken: "" }
        );
      });
    });

    it("shows a safe error and the support email when the submission fails", async () => {
      subscribeSpy.mockRejectedValueOnce(new Error("internal detail"));

      render(<Newsletter variant="human" />);

      const input = screen.getByLabelText(/email address/i);
      fireEvent.change(input, { target: { value: "error.user@example.com" } });

      const button = screen.getByRole("button", { name: /get 10% off/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByRole("alert").textContent).toMatch(
          /could not sign you up.*support@nadeonlabs\.com/i
        );
      });
    });

    it("confirms through the real action", async () => {
      subscribeSpy.mockRestore();
      render(<Newsletter variant="human" />);

      const input = screen.getByLabelText(/email address/i);
      fireEvent.change(input, { target: { value: "action.user@example.com" } });

      const button = screen.getByRole("button", { name: /get 10% off/i });
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText(/thank you for subscribing/i)).toBeDefined();
      });
    });
  });
});

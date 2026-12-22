// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

const { sendContact, liveKeys } = vi.hoisted(() => ({
  sendContact: vi.fn(),
  liveKeys: new Set<string>(),
}));
vi.mock("@/lib/providers", () => ({
  formsProvider: { sendContact },
  accountProvider: {},
  getLiveProviderKeys: () => liveKeys,
}));

import HelpPage from "@/app/(shared)/help/page";
import { ContactForm } from "@/app/(shared)/help/_components/contact-form";
import { AccessibilityContent } from "@/app/(shared)/legal/accessibility/_components/accessibility-content";
import { NotVerifiedError } from "@/lib/forms/turnstile";

/** One fake widget per `turnstile.render` call, driven like Cloudflare drives it. */
interface FakeWidget {
  options: Record<string, unknown> & {
    callback(token: string): void;
    "error-callback"(code: string): void;
    "expired-callback"(): void;
    "before-interactive-callback"(): void;
  };
  resets: number;
  removed: boolean;
}
let widgets: FakeWidget[];
const turnstile = {
  render: (_element: HTMLElement, options: FakeWidget["options"]) => {
    widgets.push({ options, resets: 0, removed: false });
    return String(widgets.length - 1);
  },
  reset: (id: string) => void (widgets[Number(id)].resets += 1),
  remove: (id: string) => void (widgets[Number(id)].removed = true),
};

const scripts = () =>
  document.querySelectorAll<HTMLScriptElement>(
    'script[src*="challenges.cloudflare.com"]'
  );
async function loadScript() {
  (window as { turnstile?: unknown }).turnstile = turnstile;
  await act(async () => void fireEvent.load(scripts()[0]));
}
const blockScript = () => act(async () => void fireEvent.error(scripts()[0]));

/** /help has other forms; the rest of the tests render only this one. */
const contact = () =>
  within(document.querySelector<HTMLElement>("#contact") ?? document.body);
const field = (label: string) =>
  contact().getByLabelText<HTMLInputElement>(label, { exact: true });
const type = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });
function fill() {
  type("Name", "Ana Prado");
  type("Email", "ana@example.com");
  type("Topic", "Pets");
  type("Message", "My jar arrived open.");
}
const submit = () =>
  act(
    async () =>
      void fireEvent.click(screen.getByRole("button", { name: "Send message" }))
  );
const tokens = () => sendContact.mock.calls.map(([p]) => p.turnstileToken);
const status = () => contact().getByRole("status");
const form = <ContactForm topics={["Pets"]} robotCheck />;

describe("VIS-49 robot check on screen", () => {
  beforeEach(() => {
    widgets = [];
    liveKeys.clear();
    sendContact.mockReset().mockResolvedValue({ success: true, id: "1" });
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(async () => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    delete (window as { turnstile?: unknown }).turnstile;
    scripts().forEach((script) => script.remove());
  });

  it("loads nothing from Cloudflare on /help while forms are switched off", async () => {
    render(<HelpPage />);
    fill();
    await submit();
    expect(status().textContent).toBe("Message sent.");
    expect(scripts()).toHaveLength(0);
  });

  it("loads nothing without a site key and leaves the answer to the server", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    render(form);
    fill();
    await submit();
    expect(scripts()).toHaveLength(0);
    expect(tokens()).toEqual([undefined]);
  });

  it("never loads on the accessibility report", () => {
    liveKeys.add("forms");
    render(<AccessibilityContent />);
    type("Name", "Sam");
    expect(scripts()).toHaveLength(0);
  });

  it("loads once, only when the person starts filling the form", async () => {
    liveKeys.add("forms");
    render(<HelpPage />);
    act(() => field("Name").focus());
    expect(scripts()).toHaveLength(0);

    fill();
    expect(scripts()).toHaveLength(1);
    await loadScript();
    expect(widgets).toHaveLength(1);
    expect(widgets[0].options).toMatchObject({
      sitekey: "site-key",
      action: "contact",
      appearance: "interaction-only",
    });

    act(() => widgets[0].options.callback("token-1"));
    await submit();
    expect(tokens()).toEqual(["token-1"]);
    expect(status().textContent).toBe("Message sent.");
  });

  it("shares the script between forms but gives each its own widget", async () => {
    const { container } = render(
      <>
        {form}
        {form}
      </>
    );
    const [one, two] = container.querySelectorAll("form");
    fireEvent.change(one.querySelector("textarea")!, {
      target: { value: "a" },
    });
    fireEvent.change(two.querySelector("textarea")!, {
      target: { value: "b" },
    });
    expect(scripts()).toHaveLength(1);
    await loadScript();
    expect(widgets).toHaveLength(2);
    cleanup();
    expect(widgets.every((widget) => widget.removed)).toBe(true);
  });

  it("waits for the check when the person is faster", async () => {
    render(form);
    fill();
    await submit();
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Sending..." })
        .disabled
    ).toBe(true);
    await loadScript();
    expect(sendContact).not.toHaveBeenCalled();
    await act(async () => widgets[0].options.callback("token-1"));
    expect(tokens()).toEqual(["token-1"]);
  });

  it("sends without a token after 10 seconds, so the server can decide", async () => {
    vi.useFakeTimers();
    render(form);
    fill();
    await submit();
    await act(() => vi.advanceTimersByTimeAsync(9_900));
    expect(sendContact).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(tokens()).toEqual([undefined]);
  });

  it("keeps the text, focuses the message and offers email when the script is blocked", async () => {
    sendContact.mockRejectedValue(new NotVerifiedError());
    render(form);
    fill();
    await blockScript();
    type("Message", "My jar arrived open!");
    type("Message", "My jar arrived open.");
    expect(scripts()).toHaveLength(0);
    await submit();
    // Still blocked: it tries the script again before giving up.
    await blockScript();

    await waitFor(() => expect(document.activeElement).toBe(status()));
    expect(tokens()).toEqual([undefined]);
    expect(status().textContent).toContain("Message not sent");
    expect(status().textContent).toContain("security check");
    expect(
      status().querySelector('a[href="mailto:support@nadeonlabs.com"]')
    ).not.toBeNull();
    expect(field("Name").value).toBe("Ana Prado");
    expect(field("Topic").value).toBe("Pets");
    expect(field("Message").value).toBe("My jar arrived open.");
  });

  it("asks for a new token on every attempt and announces each refusal", async () => {
    sendContact.mockRejectedValue(new NotVerifiedError());
    render(form);
    fill();
    await loadScript();
    act(() => widgets[0].options.callback("token-1"));
    await submit();
    await waitFor(() => expect(document.activeElement).toBe(status()));

    // Typing after a refusal must not pull the focus away.
    act(() => field("Message").focus());
    type("Message", "Edited.");
    expect(document.activeElement).toBe(field("Message"));

    await submit();
    expect(widgets[0].resets).toBe(1);
    expect(tokens()).toEqual(["token-1"]);
    await act(async () => widgets[0].options.callback("token-2"));
    expect(tokens()).toEqual(["token-1", "token-2"]);
    await waitFor(() => expect(document.activeElement).toBe(status()));
    expect(field("Message").value).toBe("Edited.");
  });

  it("renews an expired check without touching the text", async () => {
    render(form);
    fill();
    await loadScript();
    act(() => widgets[0].options.callback("old"));
    act(() => widgets[0].options["expired-callback"]());
    await submit();
    expect(sendContact).not.toHaveBeenCalled();
    expect(field("Message").value).toBe("My jar arrived open.");
    await act(async () => widgets[0].options.callback("new"));
    expect(tokens()).toEqual(["new"]);
  });

  it("restarts a failed check on submit", async () => {
    render(form);
    fill();
    await loadScript();
    act(() => widgets[0].options["error-callback"]("300010"));
    await submit();
    expect(widgets[0].resets).toBe(1);
    await act(async () => widgets[0].options["error-callback"]("300010"));
    expect(tokens()).toEqual([undefined]);
  });

  it.each(["before", "while"])(
    "points to the checkbox when Cloudflare asks for it %s sending",
    async (when) => {
      render(form);
      fill();
      await loadScript();
      const ask = () =>
        act(async () => widgets[0].options["before-interactive-callback"]());
      if (when === "before") await ask();
      await submit();
      if (when === "while") await ask();

      const group = screen.getByRole("group", { name: "Security check" });
      await waitFor(() => expect(document.activeElement).toBe(group));
      expect(status().textContent).toContain("Complete the security check");
      expect(sendContact).not.toHaveBeenCalled();

      await act(async () => widgets[0].options.callback("token-1"));
      expect(sendContact).not.toHaveBeenCalled();
      await submit();
      expect(tokens()).toEqual(["token-1"]);
    }
  );
});

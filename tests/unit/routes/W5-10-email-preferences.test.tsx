// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EmailPreferencesPage from "@/app/(account)/account/email-preferences/page";
import { emailPreferencesAction } from "@/app/(account)/account/email-preferences/_components/actions";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/forms/newsletter";
import { accountProvider, emailPreferencesProvider } from "@/lib/providers";
import type { EmailPreferences } from "@/lib/contracts/email-preferences";

const { launch, redirectMock, revalidatePathMock } = vi.hoisted(() => ({
  launch: { open: true },
  redirectMock: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
  revalidatePathMock: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  redirect: redirectMock,
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  get NEWSLETTER_ENABLED() {
    return launch.open;
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));

const customer = {
  id: "cust_TEST_owner",
  firstName: "TEST",
  lastName: "Owner",
  email: "owner@example.test",
};
const preferences: EmailPreferences = {
  ordersAndShipping: true,
  topics: {
    subscriptionReminders: false,
    humanNews: false,
    petNews: true,
    journal: false,
    offers: false,
  },
  frequency: null,
  unsubscribedAll: false,
};

function form(values: Record<string, string>) {
  const data = new FormData();
  Object.entries(values).forEach(([key, value]) => data.set(key, value));
  return data;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  redirectMock.mockClear();
  revalidatePathMock.mockClear();
});

beforeEach(() => {
  launch.open = true;
  vi.spyOn(accountProvider, "getSession").mockResolvedValue({
    accessToken: "TEST-token",
    expiresAt: "2099-01-01T00:00:00.000Z",
    customerId: customer.id,
  });
  vi.spyOn(accountProvider, "getCustomer").mockResolvedValue(customer as never);
  vi.spyOn(accountProvider, "signInUrl").mockResolvedValue("/account/login");
  vi.spyOn(emailPreferencesProvider, "getPreferences").mockResolvedValue(
    preferences
  );
  vi.spyOn(emailPreferencesProvider, "savePreferences").mockResolvedValue(
    preferences
  );
  vi.spyOn(emailPreferencesProvider, "unsubscribe").mockResolvedValue({
    ...preferences,
    unsubscribedAll: true,
  });
  vi.spyOn(emailPreferencesProvider, "resubscribe").mockResolvedValue(
    preferences
  );
});

describe("W5-10 /account/email-preferences", () => {
  it("stays closed, promising nothing, until the newsletter opens", async () => {
    launch.open = false;
    await expect(EmailPreferencesPage()).rejects.toThrow("NOT_FOUND");
    const result = await emailPreferencesAction(
      { status: "idle" },
      form({ intent: "unsubscribe", confirm: "yes" })
    );
    expect(result.status).toBe("error");
    expect(emailPreferencesProvider.unsubscribe).not.toHaveBeenCalled();
  });

  it("requires a signed-in owner before loading preferences", async () => {
    vi.spyOn(accountProvider, "getSession").mockResolvedValue(null);

    await expect(EmailPreferencesPage()).rejects.toThrow(
      "REDIRECT:/account/login"
    );
    expect(emailPreferencesProvider.getPreferences).not.toHaveBeenCalled();
  });

  it("renders provider preferences, required transactional mail, and consent actions", async () => {
    render(await EmailPreferencesPage());

    expect(
      screen.getByRole("heading", { name: "Email preferences" })
    ).toBeTruthy();
    expect(
      screen.getByText("Choose which news you get. Update anytime.")
    ).toBeTruthy();
    expect(screen.getByText("Managing emails for")).toBeTruthy();
    expect(screen.getByText("o••••@example.test")).toBeTruthy();
    expect(
      (
        screen.getByRole("checkbox", {
          name: /Orders and shipping/,
        }) as HTMLInputElement
      ).checked
    ).toBe(true);
    expect(
      (screen.getByRole("checkbox", { name: /Pet news/ }) as HTMLInputElement)
        .checked
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Unsubscribe from all" })
    ).toBeTruthy();
    expect(emailPreferencesProvider.getPreferences).toHaveBeenCalledOnce();
  });

  it("offers only what Shopify can do, with no placeholder left", async () => {
    const { container } = render(await EmailPreferencesPage());
    fireEvent.click(
      screen.getByRole("button", { name: "Unsubscribe from all" })
    );
    const names = screen
      .getAllByRole("checkbox")
      .map((box) => (box as HTMLInputElement).name);
    expect(names).toEqual(["", "humanNews", "petNews"]);
    expect(screen.queryAllByRole("radio")).toEqual([]);
    expect(container.textContent).not.toMatch(/to be confirmed|digest/i);
  });

  it("shows the consent text next to the button that resubscribes", async () => {
    vi.spyOn(emailPreferencesProvider, "getPreferences").mockResolvedValue({
      ...preferences,
      unsubscribedAll: true,
    });
    const { container } = render(await EmailPreferencesPage());
    expect(screen.getByRole("button", { name: "Resubscribe" })).toBeTruthy();
    expect(container.textContent).toContain(NEWSLETTER_CONSENT_TEXT);
    expect(container.textContent).not.toMatch(/to be confirmed/i);
  });

  it("saves both lines, and refuses a missing or foreign owner before any change", async () => {
    const saveSpy = vi.spyOn(emailPreferencesProvider, "savePreferences");
    const saved = await emailPreferencesAction(
      { status: "idle" },
      form({ intent: "save", humanNews: "on" })
    );
    expect(saved.status).toBe("success");
    expect(saveSpy).toHaveBeenCalledWith({
      topics: {
        subscriptionReminders: false,
        humanNews: true,
        petNews: false,
        journal: false,
        offers: false,
      },
      frequency: null,
    });

    for (const intent of ["unsubscribe", "resubscribe"])
      expect(
        (await emailPreferencesAction({ status: "idle" }, form({ intent })))
          .status
      ).toBe("invalid");

    vi.spyOn(accountProvider, "getSession").mockResolvedValue(null);
    const unauthorized = await emailPreferencesAction(
      { status: "idle" },
      form({ intent: "unsubscribe", confirm: "yes" })
    );
    expect(unauthorized.status).toBe("error");

    vi.spyOn(accountProvider, "getSession").mockResolvedValue({
      accessToken: "TEST-token",
      expiresAt: "2099-01-01T00:00:00.000Z",
      customerId: "cust_TEST_other",
    });
    const foreign = await emailPreferencesAction(
      { status: "idle" },
      form({ intent: "resubscribe", confirm: "yes" })
    );
    expect(foreign.status).toBe("error");
    expect(emailPreferencesProvider.unsubscribe).not.toHaveBeenCalled();
    expect(emailPreferencesProvider.resubscribe).not.toHaveBeenCalled();
  });

  it("says it failed, without personal data, when Shopify fails", async () => {
    vi.spyOn(emailPreferencesProvider, "unsubscribe").mockRejectedValue(
      new Error(`failed for ${customer.email}`)
    );
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const result = await emailPreferencesAction(
      { status: "idle" },
      form({ intent: "unsubscribe", confirm: "yes" })
    );
    expect(result).toMatchObject({ status: "error", intent: "unsubscribe" });
    expect(result.message).toMatch(/could not save/i);
    expect(JSON.stringify([result, consoleError.mock.calls])).not.toContain(
      customer.email
    );
  });

  it("asks before unsubscribing, then unsubscribes and resubscribes", async () => {
    render(await EmailPreferencesPage());
    fireEvent.click(
      screen.getByRole("button", { name: "Unsubscribe from all" })
    );
    expect(
      screen.getByRole("heading", { name: "Unsubscribe from all emails?" })
    ).toBeTruthy();
    expect(
      await emailPreferencesAction(
        { status: "idle" },
        form({ intent: "unsubscribe", confirm: "yes" })
      )
    ).toMatchObject({
      status: "success",
      preferences: { unsubscribedAll: true },
    });
    expect(
      await emailPreferencesAction(
        { status: "idle" },
        form({ intent: "resubscribe", confirm: "yes" })
      )
    ).toMatchObject({
      status: "success",
      preferences: { unsubscribedAll: false },
    });
  });
});

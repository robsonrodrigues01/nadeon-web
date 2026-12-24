// @vitest-environment jsdom
import React from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Newsletter } from "@/components/brand/newsletter";
import * as actions from "@/components/brand/newsletter/actions";
import { HumanQuizResult } from "@/app/(human-quiz)/human/quiz/_components/human-quiz-result";
import { getAllProducts } from "@/data/products";
import { toQuizProducts } from "@/lib/quiz/human";
import { QuizResultPet } from "@/components/commerce/quiz";
import { NewsletterForm } from "@/components/layout/footer";
import { FirstVisitPopup } from "@/components/layout/popup";
import { ConsentProvider } from "@/lib/consent";
import { getQuiz } from "@/lib/quiz";

vi.mock("@/lib/launch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/launch")>()),
  NEWSLETTER_ENABLED: true,
}));

const recommendation = {
  recommendedProductSlug: "biohack",
  headline: "Based on your answers",
  reasons: [],
};
const quiz = { recommendation, onRetake() {}, onEditAnswers() {} };
const places: [string, string, React.ReactElement][] = [
  ["Human footer", "human-footer", <NewsletterForm key="f" />],
  ["Pet footer", "pet-footer", <NewsletterForm key="f" line="pet" />],
  ["Human page", "human-page", <Newsletter key="n" />],
  ["Pet page", "pet-page", <Newsletter key="n" variant="pet" />],
  ["Human popup", "human-popup", <FirstVisitPopup key="p" forceOpen />],
  [
    "Pet popup",
    "pet-popup",
    <FirstVisitPopup key="p" forceOpen variant="pet" />,
  ],
  [
    "Human quiz",
    "human-quiz",
    <HumanQuizResult
      key="q"
      answers={{
        goal: "energy",
        want: "am",
        how: "caps",
        vitd: "yes",
        size: "2",
      }}
      products={toQuizProducts(getAllProducts())}
      onEdit={() => {}}
      onRetake={() => {}}
    />,
  ],
  ...(["dog", "cat", "horse"] as const).map(
    (species): [string, string, React.ReactElement] => [
      `${species} quiz`,
      "pet-quiz",
      <QuizResultPet
        key="q"
        {...quiz}
        quiz={getQuiz(species)!}
        answers={{ petName: "Max", weightLbs: 35, concern: "joints-mobility" }}
      />,
    ]
  ),
];

type Options = Record<string, (value?: string) => void> & { action: string };
let widgets: Options[];
const scripts = () =>
  document.querySelectorAll('script[src*="challenges.cloudflare.com"]');
async function loadScript() {
  (window as { turnstile?: unknown }).turnstile = {
    render: (_: HTMLElement, options: Options) => String(widgets.push(options)),
    reset() {},
    remove() {},
  };
  await act(async () => void fireEvent.load(scripts()[0]));
}

const mount = (ui: React.ReactElement) =>
  render(<ConsentProvider forceBannerOpen={false}>{ui}</ConsentProvider>);
const type = (within_ = screen as Pick<typeof screen, "getByLabelText">) =>
  fireEvent.change(within_.getByLabelText("Email address"), {
    target: { value: "ana@example.com" },
  });
const send = () =>
  act(
    async () =>
      void fireEvent.click(screen.getByRole("button", { name: "Get 10% off" }))
  );

describe("VIS-53 signup forms", () => {
  let subscribe: MockInstance<typeof actions.subscribeNewsletter>;

  beforeEach(() => {
    widgets = [];
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }));
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    subscribe = vi
      .spyOn(actions, "subscribeNewsletter")
      .mockResolvedValue({ success: true });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete (window as { turnstile?: unknown }).turnstile;
    scripts().forEach((script) => script.remove());
  });

  it.each(places)(
    "%s shows the terms and the consent first, says only where it is, and answers neutrally",
    async (_name, source, ui) => {
      mount(ui);
      const before = document.body.textContent;
      // The coupon rules the owner approved: ticket 22.
      expect(before).toMatch(
        /10% code: first order only, once per customer\. One-time purchases, Human and Pet\. Cannot be combined with other discounts\./
      );
      expect(before).toContain(
        "By signing up, you agree to receive marketing emails from Nadeon Labs and to our Terms and Privacy Policy. Unsubscribe anytime."
      );
      expect(
        screen
          .getByRole("link", { name: "Privacy Policy" })
          .getAttribute("href")
      ).toBe("/legal/privacy");

      type();
      await send();
      expect(subscribe.mock.calls).toEqual([
        [
          source,
          "ana@example.com",
          { honeypot: undefined, turnstileToken: "" },
        ],
      ]);
      expect(screen.getAllByRole("status").at(-1)!.textContent).toMatch(
        /Check your inbox.*can take until the next day.*Signed up before\?/
      );
    }
  );

  it.each(places)(
    "%s keeps the address and offers the support email on a refusal",
    async (_name, _source, ui) => {
      subscribe.mockResolvedValue({ success: false, message: "Too many." });
      mount(ui);
      type();
      await send();
      expect(document.body.textContent).toContain(
        "Too many. You can also email support@nadeonlabs.com"
      );
      expect(
        screen.getByLabelText<HTMLInputElement>("Email address").value
      ).toBe("ana@example.com");
    }
  );

  it.each(places)("%s passes on what a robot typed", async (_n, _s, ui) => {
    mount(ui);
    fireEvent.change(screen.getByLabelText("Leave this field blank"), {
      target: { value: "Acme" },
    });
    type();
    await send();
    expect(subscribe.mock.calls[0][2].honeypot).toBe("Acme");
  });

  it("gives each form on the page its own check, over one script", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    const { container } = mount(
      <>
        <Newsletter />
        <NewsletterForm />
      </>
    );
    expect(scripts()).toHaveLength(0);
    const [page, footer] = [...container.querySelectorAll("form")];
    type(within(page));
    type(within(footer));
    expect(scripts()).toHaveLength(1);
    await loadScript();
    expect(widgets.map((w) => w.action)).toEqual(["newsletter", "newsletter"]);

    // The second form's token goes with the second form only.
    act(() => widgets[1].callback("footer-token"));
    await act(async () => void fireEvent.submit(footer));
    expect(subscribe.mock.calls).toEqual([
      [
        "human-footer",
        "ana@example.com",
        { honeypot: undefined, turnstileToken: "footer-token" },
      ],
    ]);
  });

  it.each(places)(
    "%s points to the checkbox when Cloudflare asks for it",
    async (_name, _source, ui) => {
      vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
      mount(ui);
      type();
      await loadScript();
      act(() => widgets[0]["before-interactive-callback"]());
      await send();
      const check = screen.getByRole("group", { name: "Security check" });
      await waitFor(() => expect(document.activeElement).toBe(check));
      expect(document.body.textContent).toContain(
        "Complete the security check"
      );
      expect(subscribe).not.toHaveBeenCalled();
    }
  );

  it("keeps the focus inside the popup after a refusal and after success", async () => {
    mount(<FirstVisitPopup forceOpen />);
    // Opening focuses the field by itself, and that alone must not load Cloudflare.
    expect(document.activeElement).toBe(screen.getByLabelText("Email address"));

    subscribe.mockResolvedValueOnce({ success: false, message: "No." });
    type();
    await send();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByLabelText("Email address")
      )
    );
    await send();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Continue shopping" })
    );
  });

  it("keeps the confirmation open when the popup opened by itself on a first visit", async () => {
    render(
      <ConsentProvider
        initialRecord={{
          version: "1.0",
          timestamp: new Date().toISOString(),
          country: "US",
          explicit: true,
          preferences: { necessary: true, analytics: true, marketing: true },
        }}
        forceBannerOpen={false}
      >
        <FirstVisitPopup cookieName="vis53-first-visit" />
      </ConsentProvider>
    );
    type();
    await send();
    expect(screen.getByRole("status").textContent).toContain(
      "Check your inbox"
    );
    fireEvent.click(screen.getByRole("button", { name: "Continue shopping" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

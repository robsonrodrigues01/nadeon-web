// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import AffiliatesPage from "@/app/(shared)/affiliates/page";
import { submitAffiliateApplication } from "@/app/(shared)/affiliates/actions";
import CoursePage from "@/app/(shared)/courses/[curso]/page";
import { registerForCourse } from "@/app/(shared)/courses/[curso]/actions";
import ProfessionalsPage from "@/app/(shared)/professionals/page";
import { submitProfessionalApplication } from "@/app/(shared)/professionals/actions";
import WholesalePage from "@/app/(shared)/wholesale/page";
import { submitWholesaleApplication } from "@/app/(shared)/wholesale/actions";
import { DEFAULT_MARKET } from "@/lib/market";
import * as visitorMarket from "@/lib/market/visitor";
import { formsProvider, wholesaleProvider } from "@/lib/providers";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const course = (curso: string) =>
  CoursePage({ params: Promise.resolve({ curso }) });

describe("VIS-51 forms nobody answers yet", () => {
  it.each([
    [
      "/professionals",
      ProfessionalsPage,
      "Join the program",
      "Applications opening soon",
    ],
    [
      "/affiliates",
      AffiliatesPage,
      "Join the creator program",
      "Applications opening soon",
    ],
    [
      "/wholesale",
      WholesalePage,
      "Wholesale application",
      "Applications opening soon",
    ],
    [
      "/courses/30-day-longevity",
      () => course("30-day-longevity"),
      "Send me the free course",
      "Course sign-ups opening soon",
    ],
    [
      "/courses/senior-dog-care",
      () => course("senior-dog-care"),
      "Send me the free course",
      "Course sign-ups opening soon",
    ],
  ])(
    "%s shows the notice in place of the form",
    async (_route, page, heading, notice) => {
      vi.spyOn(visitorMarket, "getVisitorMarket").mockResolvedValue(
        DEFAULT_MARKET
      );
      render(await page());

      const area = within(
        screen.getByRole("heading", { name: heading }).parentElement!
      );
      expect(area.getByText(notice)).toBeTruthy();
      expect(area.queryByRole("textbox")).toBeNull();
      expect(area.queryByRole("button")).toBeNull();
    }
  );

  it("refuses valid applications sent straight to the actions", async () => {
    const send = vi.spyOn(formsProvider, "sendApplication");
    const submit = vi.spyOn(wholesaleProvider, "submit");

    await expect(
      submitProfessionalApplication(
        { status: "idle" },
        form({
          fullName: "TEST Professional",
          profession: "Veterinarian (DVM)",
          licenseOrCredential: "TEST-CREDENTIAL",
          practice: "TEST Practice",
          state: "TEST",
          email: "professional@example.test",
          phone: "TEST-000-0000",
          audience: "pet",
          recommendationModel: "referral",
          licenseConfirmation: "on",
          termsAccepted: "on",
        })
      )
    ).resolves.toEqual({ status: "error" });
    await expect(
      submitAffiliateApplication(
        { status: "idle" },
        form({
          fullName: "TEST Creator",
          email: "creator@example.test",
          socialHandles: "TEST social handle",
          contentLinks: "https://example.test/1\nhttps://example.test/2",
          audienceSize: "5K to 25K",
          niche: "both",
          guidelinesAccepted: "on",
          disclosureAccepted: "on",
        })
      )
    ).resolves.toEqual({ status: "error" });
    await expect(
      submitWholesaleApplication(
        { status: "idle" },
        form({
          businessName: "TEST Business",
          contactName: "TEST Contact",
          email: "buyer@example.test",
          phone: "TEST-000-0000",
          businessType: "Pet stores & groomers",
          state: "TEST",
          locationCount: "2",
          resellerPermitOrEin: "TEST-ID",
          estimatedMonthlyOrder: "TEST estimate",
          productLines: "pet",
          termsAccepted: "on",
        })
      )
    ).resolves.toEqual({ status: "error" });

    expect(send).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it("refuses a valid course sign-up sent straight to the action", async () => {
    const subscribe = vi.spyOn(formsProvider, "subscribe");

    await expect(
      registerForCourse(
        { success: null, message: "" },
        form({
          courseSlug: "30-day-longevity",
          firstName: "TEST",
          email: "student@example.test",
        })
      )
    ).resolves.toEqual({
      success: false,
      message: "Course sign-ups are not open yet.",
    });
    expect(subscribe).not.toHaveBeenCalled();
  });
});

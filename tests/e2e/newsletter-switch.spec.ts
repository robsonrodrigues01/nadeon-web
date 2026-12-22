import process from "node:process";
import { expect, test, type Page } from "@playwright/test";
import { NEWSLETTER_ENABLED } from "@/lib/launch";

// Com a newsletter ligada, o popup é coberto por w3-51-deferred-flows.spec.ts.
const PROMISE =
  /10% off|10% code|newsletter|join the (nadeon list|pack)|quiz (code|discount)|email (my|your) (routine|plan|results)/i;

const routes = [
  "/",
  "/human",
  "/human/shop",
  "/human/shop/capsules",
  "/human/products/biohack",
  "/human/subscribe",
  "/human/build-your-box",
  "/human/compare",
  "/human/quiz",
  "/pet",
  "/pet/dogs",
  "/pet/cats",
  "/pet/horses",
  "/pet/subscribe",
  "/pet/journal",
  "/pet/quiz",
  "/about",
  "/cart",
  "/courses/30-day-longevity",
  "/experts",
  "/faq",
  "/help",
  "/journal",
  "/journal/category/dog-health",
  "/lab-results",
  "/legal/accessibility",
  "/legal/do-not-sell",
  "/legal/privacy",
  "/legal/terms",
  "/reviews",
  "/science",
  "/shipping-returns",
  "/track",
  "/where-to-buy",
] as const;

async function expectNoOffer(page: Page) {
  // textContent, not innerText: closed accordions and hidden slides count too.
  const copy = await page.evaluate(() => {
    const body = document.body.cloneNode(true) as HTMLElement;
    body.querySelectorAll("script, style").forEach((node) => node.remove());
    const description = document
      .querySelector('meta[name="description"]')
      ?.getAttribute("content");
    return `${document.title} ${description ?? ""} ${body.textContent}`;
  });
  expect(copy).not.toMatch(PROMISE);
  await expect(page.locator("#newsletter")).toHaveCount(0);
  await expect(page.locator('a[href$="#newsletter"]')).toHaveCount(0);
}

test.describe("VIS-52 newsletter switched off", () => {
  test.skip(NEWSLETTER_ENABLED, "Covers the launch state only");

  test.beforeEach(async ({ page }) => {
    const appOrigin = new URL(
      process.env.PLAYWRIGHT_TEST_BASE_URL ??
        `http://localhost:${process.env.PORT ?? "3000"}`
    ).origin;
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === appOrigin
        ? route.continue()
        : route.fulfill({ status: 204 })
    );
  });

  for (const route of routes) {
    test(`${route} makes no coupon or newsletter promise`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      await expectNoOffer(page);
    });
  }

  for (const route of ["/human", "/pet"]) {
    test(`${route} opens no popup after consent`, async ({ page }) => {
      await page.goto(route);
      const accept = page.getByRole("button", { name: "Accept all" });
      await accept.click();
      await expect(accept).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    });
  }

  test("the Human result offers no email capture", async ({ page }) => {
    await page.goto("/human/quiz");
    await page.getByRole("button", { name: /start the quiz/i }).click();
    for (const answer of [
      "35 to 44",
      "Daily energy",
      "Most days",
      "Capsules",
      "No, I am new to NMN",
    ]) {
      await page.getByRole("button", { name: answer }).click();
      await page.getByRole("button", { name: /continue/i }).click();
    }
    await expect(page.getByTestId("quiz-result-human")).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expectNoOffer(page);
  });
});

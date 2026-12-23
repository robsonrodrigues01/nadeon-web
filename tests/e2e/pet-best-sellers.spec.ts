import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("Pet best sellers keep prices level, a steady height and pass axe", async ({
  page,
  baseURL,
}) => {
  await page
    .context()
    .addCookies([
      { name: "nadeon_first_visit_popup", value: "dismissed", url: baseURL! },
    ]);
  await page.goto("/pet");
  await page.getByRole("button", { name: "Reject non-essential" }).click();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const section = page.getByRole("region", { name: "Daily NMN for every pet" });
  const rail = section.getByRole("tabpanel");

  for (const width of [390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const heights: number[] = [];
    for (const tab of await section.getByRole("tab").all()) {
      await tab.click();
      heights.push(await section.evaluate((el) => el.clientHeight));
      const buttons = await rail
        .getByRole("button")
        .evaluateAll((all) =>
          all.map((el) => Math.round(el.getBoundingClientRect().top))
        );
      expect(new Set(buttons).size).toBe(1);
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width);
  }

  await section.getByRole("tab", { name: "All" }).click();
  const { violations } = await new AxeBuilder({ page })
    .include("#best-sellers")
    .analyze();
  expect(violations).toEqual([]);

  await page.setViewportSize({ width: 1280, height: 900 });
  await section.getByRole("button", { name: "Next products" }).click();
  await rail.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const card = rail.getByRole("article").nth(3);
  await expect(card).toBeInViewport({ ratio: 0.99 });
  await card.getByRole("button", { name: /^add to cart: /i }).click();
  await expect(page.getByRole("link", { name: "Cart (1)" })).toBeVisible();
});

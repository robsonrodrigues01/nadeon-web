import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test.beforeEach(async ({ page, baseURL }) => {
  await page
    .context()
    .addCookies([
      { name: "nadeon_first_visit_popup", value: "dismissed", url: baseURL! },
    ]);
  await page.goto("/human");
  await page.getByRole("button", { name: "Reject non-essential" }).click();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
});

test("the routine shows more complete cards on larger screens and keeps the selected format", async ({
  page,
}) => {
  const routine = page.getByRole("region", {
    name: /build your daily routine/i,
  });
  const rail = routine.getByRole("tabpanel");
  const cards = rail.getByRole("article");

  for (const [width, minimum] of [
    [1280, 4],
    [1920, 5],
    [2560, 6],
    [3520, 11],
    [3840, 12],
  ]) {
    await page.setViewportSize({ width, height: 1200 });
    await rail.evaluate((el) => el.scrollIntoView({ block: "center" }));
    for (let i = 0; i < minimum; i++) {
      await expect(cards.nth(i)).toBeInViewport({ ratio: 0.99 });
    }
    if (width === 1280) await expect(cards.nth(4)).not.toBeInViewport();
  }

  const filter = routine.getByRole("tab", { name: /tinctures/i });
  const next = routine.getByRole("button", { name: "Next product" });
  await expect(next).toBeHidden();
  await filter.click();
  await expect(next).toBeHidden();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(filter).toHaveAttribute("aria-selected", "true");
  await next.click();
  await rail.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(cards.last()).toBeInViewport({ ratio: 0.99 });
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(filter).toHaveAttribute("aria-selected", "true");
  await expect(next).toBeHidden();

  await cards
    .first()
    .getByRole("button", { name: /add .* to cart/i })
    .click();
  await expect(page.getByRole("link", { name: "Cart (1)" })).toBeVisible();
});

test("the quiz artwork fits at extreme width and slide changes keep the routine in place", async ({
  page,
}) => {
  const hero = page.getByRole("region", { name: "Hero showcase" });
  const routine = page.getByRole("region", {
    name: /build your daily routine/i,
  });
  const top = () =>
    routine.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

  for (const width of [320, 768, 1023, 1024, 5800]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 768) {
      const portrait = hero.getByRole("img");
      expect(
        await portrait.evaluate((img) => img.clientHeight)
      ).toBeLessThanOrEqual(900);
    }
    const initial = await top();
    for (const slide of await hero
      .getByRole("button", { name: /go to slide/i })
      .all()) {
      await slide.press("Enter");
      await expect(slide).toHaveAttribute("aria-current", "true");
      expect(Math.abs((await top()) - initial)).toBeLessThan(1);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width);
  }

  await expect(
    hero.getByRole("heading", { name: /find your formula/i })
  ).toBeVisible();
  const artwork = hero.locator("img:visible");
  await expect
    .poll(() =>
      artwork.evaluate((img: HTMLImageElement) => {
        if (!img.complete || !img.naturalWidth) return false;
        const fit = getComputedStyle(img).objectFit;
        const fullHeight =
          (img.clientWidth * img.naturalHeight) / img.naturalWidth;
        return (
          fit === "contain" || Math.abs(img.clientHeight - fullHeight) <= 1
        );
      })
    )
    .toBe(true);
});

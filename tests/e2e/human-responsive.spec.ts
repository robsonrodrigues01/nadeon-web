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

test("the routine keeps whole cards in view, prices level and its height steady", async ({
  page,
}) => {
  const routine = page.getByRole("region", {
    name: /build your daily routine/i,
  });
  const rail = routine.getByRole("tabpanel");
  const cards = rail.getByRole("article");
  const next = routine.getByRole("button", { name: "Next products" });

  for (const [width, minimum] of [
    [1024, 2],
    [1280, 3],
    [1920, 3],
    [3840, 8],
  ]) {
    await page.setViewportSize({ width, height: 1200 });
    await rail.evaluate((el) => el.scrollIntoView({ block: "center" }));
    for (let i = 0; i < minimum; i++) {
      await expect(cards.nth(i)).toBeInViewport({ ratio: 0.99 });
    }
    await expect(cards.last()).not.toBeInViewport();
  }

  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const heights: number[] = [];
    for (const tab of await routine.getByRole("tab").all()) {
      await tab.click();
      heights.push(await routine.evaluate((el) => el.clientHeight));
      const buttons = await rail
        .getByRole("button")
        .evaluateAll((all) =>
          all.map((el) => Math.round(el.getBoundingClientRect().top))
        );
      expect(new Set(buttons).size).toBe(1);
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2);
  }

  const filter = routine.getByRole("tab", { name: /tinctures/i });
  await filter.click();
  await expect(next).toBeHidden();
  await routine.getByRole("tab", { name: /^all$/i }).click();
  await next.click();
  // The click only needs the arrow in view, so the cards may be below the fold.
  await rail.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(cards.nth(3)).toBeInViewport({ ratio: 0.99 });
  await expect(cards.first()).not.toBeInViewport();

  await cards
    .nth(3)
    .getByRole("button", { name: /^add to cart: /i })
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

test("routine title grows under magnification and home controls have room for touch", async ({
  page,
}) => {
  const title = page.getByRole("heading", {
    name: /build your daily routine/i,
  });
  const fontSize = () =>
    title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await page.setViewportSize({ width: 800, height: 900 });
  const original = await fontSize();
  for (const width of [400, 320, 768, 1280, 3840]) {
    await page.setViewportSize({ width, height: 900 });
    // Half the CSS viewport models 2x zoom. Native zoom is verified in Chrome.
    if (width === 400) expect(2 * (await fontSize())).toBeGreaterThan(original);
    const small = await page
      .locator("main :is(a, button, summary, input):visible")
      .evaluateAll((controls) =>
        controls
          .filter((el) => {
            const { width, height } = el.getBoundingClientRect();
            return width < 44 || height < 44;
          })
          .map((el) => el.getAttribute("aria-label") || el.textContent)
      );
    expect(small).toEqual([]);
  }
});

test("keyboard users can reach the last formula with visible focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const rail = page.getByRole("tabpanel");
  const cards = rail.getByRole("article");
  await page.getByRole("tab", { name: /^all\b/i }).focus();
  const name = cards.last().getByRole("heading").getByRole("link");
  const limit = await rail.locator("a, button").count();
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press("Tab");
    if (await name.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(name).toBeInViewport({ ratio: 0.99 });
  await expect(name).toBeFocused();
  expect(
    await name.evaluate((el) => {
      const style = getComputedStyle(el);
      return (
        el.matches(":focus-visible") &&
        (style.outlineStyle !== "none" || style.boxShadow !== "none")
      );
    })
  ).toBe(true);
});

test("narrow desktop windows reflow at 400% zoom", async ({ page }) => {
  // 800 x 900 at 400% browser zoom.
  await page.setViewportSize({ width: 200, height: 225 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(200);
  const controls = page
    .getByRole("banner")
    .locator("a:visible, button:visible");
  await expect(controls).toHaveCount(4);
  for (const control of await controls.all()) {
    const box = await control.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

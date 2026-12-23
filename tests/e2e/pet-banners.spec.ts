import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const [width, height, file] of [
  [390, 844, "pet-collie-portrait.webp"],
  [844, 390, "pet-border-collie-wide.webp"],
  [1024, 768, "pet-border-collie-wide.webp"],
] as const) {
  test(`Pet loads the right first banner at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const photos = new Set<string>();
    page.on("request", (request) => {
      const name = decodeURIComponent(request.url()).match(
        /heroes\/(pet-(?:border-collie-wide|collie-portrait)\.webp)/
      );
      if (name) photos.add(name[1]);
    });
    await page.goto("/pet");
    const hero = page.getByRole("region", { name: "Hero Carousel" });
    const image = hero.getByRole("img", { name: /Border collie/i });
    await image.evaluate((img: HTMLImageElement) => img.decode());
    expect([...photos]).toEqual([file]);
    await expect(image).toBeInViewport();
  });
}

test("Pet mobile banners fill the hero, keep their height and pass axe", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pet");
  const hero = page.getByRole("region", { name: "Hero Carousel" });
  const bounds = (await hero.boundingBox())!;
  for (let slide = 1; slide <= 3; slide++) {
    await hero
      .getByRole("button", { name: new RegExp(`Go to slide ${slide}:`) })
      .click();
    const image = hero.getByRole("img");
    await expect(image).toBeVisible();
    const box = (await image.boundingBox())!;
    expect(box.width).toBeCloseTo(bounds.width, 0);
    expect(box.height).toBeGreaterThanOrEqual(bounds.height - 2);
    expect((await hero.boundingBox())!.height).toBeCloseTo(bounds.height, 0);
    const scan = await new AxeBuilder({ page })
      .include('[aria-label="Hero Carousel"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(scan.violations, `Pet slide ${slide}`).toEqual([]);
  }
});

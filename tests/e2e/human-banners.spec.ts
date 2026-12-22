import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const [width, height, file] of [
  [390, 844, "biohack-portrait.webp"],
  [844, 390, "biohack-water.webp"],
  [1024, 768, "biohack-water.webp"],
] as const) {
  test(`Human loads only the visible BioHack artwork at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const photos: string[] = [];
    page.on("request", (request) => {
      const url = decodeURIComponent(request.url());
      if (/heroes\/biohack-(water|portrait)\.webp/.test(url)) photos.push(url);
    });
    await page.goto("/human");
    const hero = page.getByRole("region", { name: "Hero showcase" });
    const image = hero.getByRole("img", { name: /BioHack jar/i });
    await image.evaluate((img: HTMLImageElement) => img.decode());
    expect(photos).toHaveLength(1);
    expect(photos[0]).toContain(file);
    await expect(image).toBeInViewport();
    if (width === 390) {
      expect(
        await image.evaluate(
          (img: HTMLImageElement) => img.naturalHeight > img.naturalWidth
        )
      ).toBe(true);
      const consent = page.getByRole("region", {
        name: "Cookie consent banner",
      });
      await expect(consent).toBeHidden();
      const bounds = (await hero.boundingBox())!;
      const box = (await image.boundingBox())!;
      expect(box.x).toBeCloseTo(bounds.x, 0);
      expect(box.y).toBeCloseTo(bounds.y, 0);
      expect(box.width).toBeCloseTo(bounds.width, 0);
      expect(box.height).toBeGreaterThanOrEqual(bounds.height - 2);
      await page.mouse.wheel(0, 150);
      await expect(consent).toBeVisible();
      expect((await consent.boundingBox())!.height).toBeLessThan(180);
      await page.getByRole("button", { name: "Reject non-essential" }).click();
      await expect(consent).toBeHidden();
      await expect(
        hero.getByRole("button", { name: /Go to slide 4/ })
      ).toBeInViewport({ ratio: 1 });
    }
  });
}

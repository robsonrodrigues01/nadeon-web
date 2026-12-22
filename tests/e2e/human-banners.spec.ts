import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const [width, height, file] of [
  [390, 844, "biohack-m.webp"],
  [844, 390, "biohack-m.webp"],
  [1024, 768, "biohack-water.webp"],
] as const) {
  test(`Human loads only the visible BioHack artwork at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const photos: string[] = [];
    page.on("request", (request) => {
      const url = decodeURIComponent(request.url());
      if (/heroes\/biohack-(water|m)\.webp/.test(url)) photos.push(url);
    });
    await page.goto("/human");
    const hero = page.getByRole("region", { name: "Hero showcase" });
    const image = hero.getByRole("img", { name: /BioHack jar/i });
    await image.evaluate((img: HTMLImageElement) => img.decode());
    expect(photos).toHaveLength(1);
    expect(photos[0]).toContain(file);
    await expect(image).toBeInViewport();
    if (width === 390) {
      const consent = page.getByRole("region", {
        name: "Cookie consent banner",
      });
      await expect(consent).toBeVisible();
      const box = (await image.boundingBox())!;
      expect(box.y + box.height).toBeLessThan((await consent.boundingBox())!.y);
      await page.getByRole("button", { name: "Reject non-essential" }).click();
      await expect(
        hero.getByRole("button", { name: /Go to slide 4/ })
      ).toBeInViewport({ ratio: 1 });
    }
  });
}

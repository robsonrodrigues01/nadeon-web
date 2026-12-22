import { expect, test } from "@playwright/test";

// The mock session lives in the server process: signing out ends it for every
// other account test, so this runs after the whole suite.
test("signs out and redirects to login URL", async ({ page }) => {
  await page.goto("/account");

  const signOutButton = page.getByRole("button", { name: /sign out/i });
  await expect(signOutButton).toBeVisible();

  // Submitting sign out redirects to login URL with returnTo parameter
  await Promise.all([
    page.waitForURL(/account\/login/i),
    signOutButton.click(),
  ]);

  expect(page.url()).toContain("/account/login");
});

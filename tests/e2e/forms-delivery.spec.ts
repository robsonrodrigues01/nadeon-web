import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { HONEYPOT_NAME } from "@/lib/forms/honeypot";

// The shared server has the forms switched off, where nothing can fail or reach
// a limit. This one serves the same build with them on and a fake outside world.
const PORT = Number(process.env.PORT || 3000) + 2;
const ORIGIN = `http://localhost:${PORT}`;
const SUPPORT = "support@nadeonlabs.com";
const WIDTHS = [375, 768, 1280];

let server: ChildProcess;

// One worker, so only one extra server.
test.describe.configure({ mode: "default" });

test.beforeAll(async () => {
  const preload = path.resolve("tests/fixtures/forms-server.cjs");
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--port", String(PORT)],
    {
      stdio: "ignore",
      env: {
        ...process.env,
        NODE_OPTIONS: `--require "${preload}"`,
        PROVIDERS: "",
        PROVIDERS_LIVE: "forms",
        DATABASE_URL: "postgres://user:password@db.example.test/forms",
        CRON_SECRET: "e2e-counter-key-only",
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "e2e-site-key",
        TURNSTILE_SECRET_KEY: "e2e-secret-key",
        MAILYTE_API_KEY: "",
      },
    }
  );
  await expect(async () => {
    expect(server.exitCode).toBeNull();
    expect((await fetch(`${ORIGIN}/help`)).status).toBe(200);
  }).toPass({ timeout: 60_000 });
});

test.afterAll(() => {
  server.kill();
});

let visitors = 0;

/** A visitor of its own: the limits count connections and addresses. */
async function visit(page: Page, width: number, route: string) {
  visitors += 1;
  await page.setViewportSize({ width, height: 800 });
  await page.setExtraHTTPHeaders({
    "cf-connecting-ip": `203.0.113.${visitors}`,
  });
  await page.goto(ORIGIN + route, { waitUntil: "networkidle" });
  return `visitor-${visitors}@example.com`;
}

/** Reaches a control as a keyboard does. The trap for robots must never get the focus. */
async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 12; i++) {
    if (await target.evaluate((node) => node === document.activeElement))
      return;
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => document.activeElement?.getAttribute("name"))
    ).not.toBe(HONEYPOT_NAME);
  }
  await expect(target).toBeFocused();
}

async function typeIn(page: Page, target: Locator, text: string) {
  await tabTo(page, target);
  await page.keyboard.type(text);
}

/** An outcome a screen reader announces: in the live region, which also has the focus. */
async function expectAnnounced(region: Locator, text: string | RegExp) {
  await expect(region).toContainText(text);
  await expect(region).toHaveAttribute("aria-live", "polite");
  await expect(region).toBeFocused();
  await expect(region).toBeInViewport();
}

for (const width of WIDTHS) {
  test.describe(`${width} px, by keyboard`, () => {
    async function sendContact(page: Page, email: string) {
      const form = page.locator("#contact form");
      await form.getByLabel("Name").focus();
      await typeIn(page, form.getByLabel("Name"), "Ana Prado");
      await typeIn(page, form.getByLabel("Email"), email);
      await typeIn(page, form.getByLabel("Topic"), "Orders");
      await expect(form.getByLabel("Topic")).toHaveValue("Orders & Shipping");
      await typeIn(
        page,
        form.getByRole("textbox", { name: "Message" }),
        "My jar arrived open."
      );
      await tabTo(page, form.getByRole("button", { name: "Send message" }));
      await page.keyboard.press("Enter");
      return form;
    }

    test("contact: confirms, then refuses clearly over the limit", async ({
      page,
    }) => {
      const email = await visit(page, width, "/help");
      const status = page.locator("#contact form").getByRole("status");
      // The live region is there, empty, before it has something to say.
      await expect(status).toHaveText("");
      for (let i = 0; i < 3; i++) {
        const form = await sendContact(page, email);
        await expect(status).toHaveText("Message sent.");
        await expect(form.getByLabel("Name")).toHaveValue("");
      }

      const form = await sendContact(page, email);
      await expectAnnounced(status, /not sent: we have received too many/i);
      await expect(status).toContainText(SUPPORT);
      await expect(form.getByRole("textbox", { name: "Message" })).toHaveValue(
        "My jar arrived open."
      );
    });

    test("contact: keeps the text when it cannot be stored", async ({
      page,
    }) => {
      const email = await visit(page, width, "/help");
      const form = await sendContact(page, `database-down-${email}`);
      const status = form.getByRole("status");
      await expectAnnounced(status, "Message not sent. Try again.");
      await tabTo(page, status.getByRole("link", { name: SUPPORT }));
      await expect(form.getByRole("textbox", { name: "Message" })).toHaveValue(
        "My jar arrived open."
      );
    });

    async function sendFeedback(page: Page, email: string) {
      const name = page.locator("#feedback-name");
      await name.focus();
      await typeIn(page, name, "Sam Reader");
      await typeIn(page, page.locator("#feedback-email"), email);
      await typeIn(
        page,
        page.locator("#feedback-description"),
        "The quiz has no focus ring."
      );
      await tabTo(page, page.getByRole("button", { name: "Send feedback" }));
      await page.keyboard.press("Enter");
    }

    test("accessibility: confirms", async ({ page }) => {
      const email = await visit(page, width, "/legal/accessibility");
      await sendFeedback(page, email);
      const card = page.getByTestId("feedback-success-card");
      await expect(card.getByRole("status")).toHaveText("Feedback received.");
      await expect(card.getByRole("heading")).toBeVisible();
    });

    test("accessibility: keeps the text when it cannot be stored", async ({
      page,
    }) => {
      const email = await visit(page, width, "/legal/accessibility");
      await sendFeedback(page, `database-down-${email}`);
      const status = page.locator("#feedback-validation-error");
      await expectAnnounced(status, "Unable to submit feedback.");
      await expect(status).toContainText(SUPPORT);
      await expect(page.locator("#feedback-description")).toHaveValue(
        "The quiz has no focus ring."
      );
    });

    async function sendOptOut(page: Page, email: string) {
      const choice = page.getByRole("radio", { name: /^do not sell/i });
      await choice.focus();
      await typeIn(page, page.locator("#user-email"), email);
      await tabTo(page, page.getByRole("button", { name: "Submit request" }));
      await page.keyboard.press("Enter");
    }

    test("privacy: confirms every request, also over the limit", async ({
      page,
    }) => {
      const email = await visit(page, width, "/legal/do-not-sell");
      const heading = page.getByRole("heading", { name: "Request received" });
      // From the fourth on the address is over its limit, which only marks it.
      for (let i = 0; i < 4; i++) {
        await sendOptOut(page, email);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect(page.getByText(/reference #web-/i)).toBeVisible();
        await expect(
          page.getByTestId("privacy-confirmation").getByRole("status")
        ).toHaveText("Request received.");
        // The focus is visible, not only there.
        await expect(heading).not.toHaveCSS("box-shadow", "none");
        const again = page.getByRole("button", { name: /another request/i });
        await tabTo(page, again);
        await page.keyboard.press("Enter");
      }
    });

    test("privacy: keeps the text when it cannot be stored", async ({
      page,
    }) => {
      const email = await visit(page, width, "/legal/do-not-sell");
      await sendOptOut(page, `database-down-${email}`);
      const status = page.locator("#privacy-validation-error");
      await expectAnnounced(status, "Unable to submit request.");
      await expect(status).toContainText(SUPPORT);
      await expect(page.locator("#user-email")).toHaveValue(
        `database-down-${email}`
      );
    });
  });
}

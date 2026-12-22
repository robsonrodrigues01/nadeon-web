import crypto from "crypto";
import { describe, expect, it, beforeEach, vi, afterEach } from "vitest";
import { POST } from "@/app/api/webhooks/route";

const revalidatePathMock = vi.hoisted(() => vi.fn());
const revalidateTagMock = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}));

function signPayload(body: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(body, "utf8")
    .digest("base64");
}

describe("POST /api/webhooks", () => {
  const TEST_SECRET = "TEST_webhook_secret_key_1234567890";
  let originalEnvSecret: string | undefined;
  let consoleInfoSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    originalEnvSecret = process.env.SHOPIFY_WEBHOOK_SECRET;
    process.env.SHOPIFY_WEBHOOK_SECRET = TEST_SECRET;
    revalidatePathMock.mockClear();
    revalidateTagMock.mockClear();
    consoleInfoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env.SHOPIFY_WEBHOOK_SECRET = originalEnvSecret;
    consoleInfoSpy.mockRestore();
  });

  it("returns 401 when SHOPIFY_WEBHOOK_SECRET is not configured", async () => {
    delete process.env.SHOPIFY_WEBHOOK_SECRET;

    const request = new Request("http://localhost:3000/api/webhooks", {
      method: "POST",
      headers: {
        "x-shopify-hmac-sha256": "fake-hmac",
        "x-shopify-topic": "checkouts/create",
      },
      body: JSON.stringify({ id: "TEST-1" }),
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
    expect(await response.text()).toContain("missing secret");
  });

  it("returns 401 when x-shopify-hmac-sha256 header is missing", async () => {
    const request = new Request("http://localhost:3000/api/webhooks", {
      method: "POST",
      headers: {
        "x-shopify-topic": "checkouts/create",
      },
      body: JSON.stringify({ id: "TEST-1" }),
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
    expect(await response.text()).toContain("missing HMAC header");
  });

  it("returns 401 when HMAC signature is invalid", async () => {
    const body = JSON.stringify({ id: "TEST-checkout-1" });
    const wrongSignature = signPayload(body, "WRONG_SECRET");

    const request = new Request("http://localhost:3000/api/webhooks", {
      method: "POST",
      headers: {
        "x-shopify-hmac-sha256": wrongSignature,
        "x-shopify-topic": "checkouts/create",
      },
      body,
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
    expect(await response.text()).toContain("invalid HMAC signature");
  });

  it("returns 400 when body is not valid JSON", async () => {
    const invalidBody = "invalid-json-{";
    const signature = signPayload(invalidBody, TEST_SECRET);

    const request = new Request("http://localhost:3000/api/webhooks", {
      method: "POST",
      headers: {
        "x-shopify-hmac-sha256": signature,
        "x-shopify-topic": "checkouts/create",
      },
      body: invalidBody,
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(await response.text()).toContain("invalid JSON payload");
  });

  it("returns 400 when body is null or non-object JSON", async () => {
    for (const invalidPayload of ["null", "123", '"plain string"', "[]"]) {
      const signature = signPayload(invalidPayload, TEST_SECRET);

      const request = new Request("http://localhost:3000/api/webhooks", {
        method: "POST",
        headers: {
          "x-shopify-hmac-sha256": signature,
          "x-shopify-topic": "checkouts/create",
        },
        body: invalidPayload,
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      expect(await response.text()).toContain("invalid JSON payload");
    }
  });

  it("returns 400 when expected fields are missing for a topic", async () => {
    // Missing product id and handle
    const emptyProductBody = JSON.stringify({ title: "TEST" });
    const productSig = signPayload(emptyProductBody, TEST_SECRET);
    const productReq = new Request("http://localhost:3000/api/webhooks", {
      method: "POST",
      headers: {
        "x-shopify-hmac-sha256": productSig,
        "x-shopify-topic": "products/update",
      },
      body: emptyProductBody,
    });
    const productRes = await POST(productReq);
    expect(productRes.status).toBe(400);
    expect(await productRes.text()).toContain("missing product id or handle");
  });

  it.each(["products/create", "products/update"])(
    "processes %s and revalidates product and catalog routes",
    async (topic) => {
      const payload = {
        id: 7701,
        handle: "TEST-super-blend",
        title: "TEST Super Blend",
      };
      const body = JSON.stringify(payload);
      const signature = signPayload(body, TEST_SECRET);

      const request = new Request("http://localhost:3000/api/webhooks", {
        method: "POST",
        headers: {
          "x-shopify-hmac-sha256": signature,
          "x-shopify-topic": topic,
        },
        body,
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toEqual({ received: true });

      expect(revalidatePathMock).toHaveBeenCalledWith(
        "/human/products/TEST-super-blend"
      );
      expect(revalidatePathMock).toHaveBeenCalledWith(
        "/pet/products/TEST-super-blend"
      );
      expect(revalidatePathMock).toHaveBeenCalledWith("/human/shop");
      expect(revalidatePathMock).toHaveBeenCalledWith("/pet/dogs");
      expect(revalidatePathMock).toHaveBeenCalledWith("/pet/cats");
      expect(revalidatePathMock).toHaveBeenCalledWith("/pet/horses");
      expect(revalidatePathMock).toHaveBeenCalledWith("/");
      expect(revalidateTagMock).toHaveBeenCalledWith(
        "product-TEST-super-blend",
        "max"
      );
      expect(revalidateTagMock).toHaveBeenCalledWith("catalog", "max");
    }
  );

  it("refreshes the catalog on products/delete, which carries only the id", async () => {
    const body = JSON.stringify({ id: 7701 });
    const response = await POST(
      new Request("http://localhost:3000/api/webhooks", {
        method: "POST",
        headers: {
          "x-shopify-hmac-sha256": signPayload(body, TEST_SECRET),
          "x-shopify-topic": "products/delete",
        },
        body,
      })
    );
    expect(response.status).toBe(200);
    expect(revalidateTagMock).toHaveBeenCalledWith("catalog", "max");
  });

  it.each(["customers/update", "checkouts/create", "orders/create"])(
    "accepts and ignores %s, without logging personal data",
    async (topic) => {
      const body = JSON.stringify({ id: "TEST-1", email: "ana@example.com" });
      const response = await POST(
        new Request("http://localhost:3000/api/webhooks", {
          method: "POST",
          headers: {
            "x-shopify-hmac-sha256": signPayload(body, TEST_SECRET),
            "x-shopify-topic": topic,
          },
          body,
        })
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ received: true });
      expect(revalidatePathMock).not.toHaveBeenCalled();
      expect(consoleInfoSpy.mock.calls).toEqual([
        [`[webhook] topic=${topic} status=ignored`],
      ]);
    }
  );
});

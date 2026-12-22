// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { CartSummary } from "@/app/(shared)/cart/_components/cart-summary";
import { CartDrawerFooter } from "@/components/commerce/cart-drawer/cart-drawer-footer";
import { CHECKOUT_ENABLED, type Cart } from "@/lib/providers/client";

const money = { amount: 65, currencyCode: "USD" };
const cart: Cart = {
  id: "cart_vis44",
  lines: [],
  discountCodes: [],
  subtotalPrice: money,
  totalDiscount: { amount: 0, currencyCode: "USD" },
  totalPrice: money,
  totalQuantity: 1,
  checkoutUrl: "https://checkout.nadeon.com/mock/cart_vis44",
};

describe("checkout while the simulated cart is active", () => {
  afterEach(cleanup);

  it("is off unless the live cart is on", () => {
    expect(CHECKOUT_ENABLED).toBe(false);
  });

  it.each([
    ["drawer", <CartDrawerFooter key="drawer" cart={cart} />],
    [
      "cart page",
      <CartSummary
        key="page"
        cart={cart}
        catalog={new Map()}
        pending={false}
        run={async () => {}}
      />,
    ],
  ])("shows the notice and no way to pay in the %s", (_name, ui) => {
    render(ui);
    expect(screen.getByText("Checkout opening soon")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /checkout|pay with/i })).toBe(
      null
    );
  });
});

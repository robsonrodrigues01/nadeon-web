import { OpeningSoon } from "@/components/brand/opening-soon";

/** Takes the place of the checkout button while CHECKOUT_ENABLED is false. */
export function CheckoutSoon() {
  return (
    <OpeningSoon title="Checkout opening soon">
      We&apos;re putting the final touches on our store and are not taking
      orders yet.
    </OpeningSoon>
  );
}

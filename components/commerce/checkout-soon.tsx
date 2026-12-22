/** Takes the place of the checkout button while CHECKOUT_ENABLED is false. */
export function CheckoutSoon() {
  return (
    <div className="rounded-field border border-border bg-bg p-4 text-center">
      <p className="font-bold text-fg">Checkout opening soon</p>
      <p className="mt-1 text-sm text-fg-muted">
        We&apos;re putting the final touches on our store and are not taking
        orders yet.
      </p>
    </div>
  );
}

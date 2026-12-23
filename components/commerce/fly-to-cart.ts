/** Sends a copy of the card photo to the visible header cart. Decorative only. */
export function flyToCart(card: Element | null) {
  const photo = card?.querySelector<HTMLImageElement>("img:not([aria-hidden])");
  const cart = [
    ...document.querySelectorAll<HTMLElement>('header a[href="/cart"]'),
  ].find((link) => link.getClientRects().length);
  if (
    !photo?.currentSrc ||
    !cart ||
    typeof photo.animate !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const from = photo.getBoundingClientRect();
  const to = cart.getBoundingClientRect();
  // Below 320 px the header scrolls away with the page.
  if (to.bottom < 0) return;

  const copy = new Image();
  copy.src = photo.currentSrc;
  copy.alt = "";
  Object.assign(copy.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: "contain",
    pointerEvents: "none",
    zIndex: "45",
  });
  document.body.append(copy);

  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const duration = 750;
  // Different easing per axis bends the straight line into an arc.
  copy.animate([{ translate: "0" }, { translate: `${x}px` }], {
    duration,
    easing: "ease-in",
    fill: "forwards",
  });
  copy.animate([{ transform: "none" }, { transform: `translateY(${y}px)` }], {
    duration,
    easing: "ease-out",
    fill: "forwards",
  });
  copy.animate(
    [
      { scale: 1, opacity: 1 },
      { scale: 0.45, opacity: 1, offset: 0.6 },
      { scale: 0.1, opacity: 0.4 },
    ],
    { duration, fill: "forwards" }
  ).onfinish = () => {
    copy.remove();
    cart.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], {
      duration: 300,
      easing: "ease-out",
    });
  };
}

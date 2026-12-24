/** Motion helpers for the Human quiz. They touch the DOM, never the state. */

export const reducedMotion = () =>
  typeof window.matchMedia !== "function" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const OUT = "cubic-bezier(.16,1,.3,1)";
const timing = (
  duration: number,
  easing: string
): KeyframeAnimationOptions => ({
  duration,
  easing,
  fill: "forwards",
});

let latest = 0;

/**
 * Floods the screen with the picked option's color, runs `swap` underneath and
 * lifts the color away. A new flood may start while the last one is lifting. `end` covers the whole page for the result.
 */
export async function flood(
  veil: HTMLElement,
  card: HTMLElement,
  tap: { x: number; y: number } | null,
  end: boolean,
  swap: () => void
) {
  const run = ++latest;
  veil.getAnimations().forEach((animation) => animation.cancel());
  veil.replaceChildren();

  const box = card.getBoundingClientRect();
  const side = card.closest("[data-side]");
  const left =
    !end && side && innerWidth >= 900 ? side.getBoundingClientRect().left : 0;
  const width = innerWidth - left;
  const x = (tap?.x ?? box.x + box.width / 2) - left;
  const y = tap?.y ?? box.y + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, width - x),
    Math.max(y, innerHeight - y)
  );
  const tone = getComputedStyle(card).getPropertyValue("--tone");

  veil.style.display = "block";
  veil.style.left = `${left}px`;
  veil.style.background = end
    ? "var(--fg)"
    : `color-mix(in srgb, ${tone || "var(--accent)"} 55%, white)`;

  const running = [
    veil.animate(
      {
        clipPath: [
          `circle(0 at ${x}px ${y}px)`,
          `circle(${radius}px at ${x}px ${y}px)`,
        ],
      },
      timing(440, "cubic-bezier(.6,0,.2,1)")
    ),
  ];

  const pack = end ? null : card.querySelector<HTMLImageElement>("[data-pack]");
  let copy: HTMLImageElement | undefined;
  let grown = "";
  let gone = "";
  if (pack) {
    const from = pack.getBoundingClientRect();
    const scale = Math.min(
      (innerHeight * 0.56) / from.height,
      (width * 0.7) / from.width
    );
    copy = pack.cloneNode() as HTMLImageElement;
    copy.className = "";
    copy.style.cssText = `left:${from.x - left}px;top:${from.y}px;width:${from.width}px;height:${from.height}px;max-width:none`;
    veil.append(copy);
    const dx = width / 2 - (from.x - left + from.width / 2);
    const dy = innerHeight / 2 - (from.y + from.height / 2);
    grown = `translate(${dx}px,${dy}px) scale(${scale})`;
    gone = `translate(${dx}px,${dy - innerHeight * 0.35}px) scale(${scale})`;
    running.push(
      copy.animate({ transform: ["none", grown] }, timing(520, OUT))
    );
  }

  try {
    await Promise.all(running.map((animation) => animation.finished));
    swap();
    await Promise.all([
      veil.animate(
        { clipPath: ["inset(0 0 0 0)", "inset(0 0 100% 0)"] },
        timing(560, OUT)
      ).finished,
      copy?.animate({ transform: [grown, gone] }, timing(560, OUT)).finished,
    ]);
  } catch (error) {
    if (run === latest) throw error;
  } finally {
    if (run === latest) {
      veil.getAnimations().forEach((animation) => animation.cancel());
      veil.style.display = "none";
      veil.replaceChildren();
    }
  }
}

/** Runs a light across the pack only, using the photo's own transparency. */
export function shine(image: HTMLImageElement, className: string, wait = 0) {
  if (reducedMotion() || image.dataset.shining || !image.naturalWidth) return;
  const canvas = document.createElement("canvas");
  const width = (canvas.width = 350);
  const height = (canvas.height = Math.round(
    (350 * image.naturalHeight) / image.naturalWidth
  ));
  const context = canvas.getContext("2d");
  if (!context) return;
  image.dataset.shining = "true";
  canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  const start = performance.now() + wait;

  const draw = (now: number) => {
    const progress = (now - start) / 1100;
    if (progress >= 1 || !image.isConnected) {
      canvas.remove();
      delete image.dataset.shining;
      return;
    }
    if (progress > 0) {
      if (!canvas.isConnected) image.after(canvas);
      const x = -width + progress * 3 * width;
      const light = context.createLinearGradient(
        x,
        0,
        x + width * 0.7,
        width * 0.35
      );
      light.addColorStop(0, "transparent");
      light.addColorStop(0.35, "rgb(255 196 120 / 35%)");
      light.addColorStop(0.5, "rgb(255 255 255 / 80%)");
      light.addColorStop(0.65, "rgb(190 160 255 / 35%)");
      light.addColorStop(1, "transparent");
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      context.globalCompositeOperation = "source-in";
      context.fillStyle = light;
      context.fillRect(0, 0, width, height);
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/** Counts a price up to the text already on the page. */
export function countUp(
  element: HTMLElement,
  amount: number,
  format: (amount: number) => string
) {
  if (reducedMotion()) return () => {};
  const start = performance.now() + 500;
  let frame = 0;
  const draw = (now: number) => {
    const progress = Math.max(0, Math.min(1, (now - start) / 800));
    element.textContent = format(
      progress === 1 ? amount : Math.round(amount * (1 - (1 - progress) ** 4))
    );
    if (progress < 1) frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    element.textContent = format(amount);
  };
}

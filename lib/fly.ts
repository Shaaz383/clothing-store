/**
 * "Fly to cart" animation: a small dot leaves the Add button, arcs up and
 * lands on the cart icon. Uses the Web Animations API with transform and
 * opacity only, and is skipped for visitors who prefer reduced motion.
 */
export function flyToCart(from: HTMLElement, to: HTMLElement | null): void {
  if (!to || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (b.width === 0) return;

  const size = 14;
  const startX = a.left + a.width / 2;
  const startY = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - startX;
  const dy = b.top + b.height / 2 - startY;

  const dot = document.createElement("span");
  dot.setAttribute("aria-hidden", "true");
  Object.assign(dot.style, {
    position: "fixed",
    left: `${startX - size / 2}px`,
    top: `${startY - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    background: "rgb(var(--accent))",
    zIndex: "90",
    pointerEvents: "none",
    willChange: "transform, opacity",
  });
  document.body.appendChild(dot);

  const anim = dot.animate(
    [
      { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
      {
        transform: `translate(${dx * 0.45}px, ${Math.min(dy * 0.45, 0) - 70}px) scale(1.2)`,
        opacity: 1,
        offset: 0.45,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(0.35)`, opacity: 0.5 },
    ],
    { duration: 680, easing: "cubic-bezier(0.4, 0.1, 0.3, 1)" },
  );
  anim.onfinish = () => dot.remove();
  anim.oncancel = () => dot.remove();
}

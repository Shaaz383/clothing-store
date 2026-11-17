"use client";

import { formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";
import { ArrowRightIcon } from "./Icons";

/**
 * Mobile-only bar at the bottom of the screen once something is in the cart:
 * "2 items · ₹598 — View cart". One tap opens the cart.
 */
export default function CartBar() {
  const { ready, count, totals, open, openCart } = useCart();
  const show = ready && count > 0 && !open;

  return (
    <div
      aria-hidden={!show}
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 transition-[transform,opacity] duration-300 md:hidden ${
        show ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      }`}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={openCart}
        className="pointer-events-auto flex h-14 w-full items-center justify-between rounded-md bg-primary px-5 text-onprimary"
      >
        <span className="text-[13px] font-medium tabular-nums">
          {count} {count === 1 ? "item" : "items"} · {formatPrice(totals.subtotal)}
        </span>
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em]">
          View cart <ArrowRightIcon className="h-[18px] w-[18px]" />
        </span>
      </button>
    </div>
  );
}

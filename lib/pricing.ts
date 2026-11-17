import { site } from "@/data/site";

export type Coupon = (typeof site.shopping.coupons)[number];
export type Mode = "delivery" | "pickup";

/** Find a coupon by what the customer typed (not case sensitive). */
export function findCoupon(code: string): Coupon | undefined {
  const c = code.trim().toUpperCase();
  return site.shopping.coupons.find((x) => x.code === c);
}

/** Rupees off for a coupon, or 0. */
export function couponValue(coupon: Coupon | undefined, subtotal: number): number {
  if (!coupon || subtotal < coupon.minSubtotal) return 0;
  const raw = coupon.flat ?? Math.floor((subtotal * coupon.percent) / 100);
  return Math.min(raw, coupon.maxOff ?? raw, subtotal);
}

export type Totals = {
  subtotal: number;
  savings: number;
  discount: number;
  delivery: number;
  total: number;
  /** Rupees still to add for free delivery (0 when already free or pickup). */
  toFree: number;
  belowMin: number;
};

/** Every number in the bill, in one place. */
export function computeTotals(subtotal: number, mrpTotal: number, mode: Mode, coupon?: Coupon): Totals {
  const { deliveryFee, freeDeliveryAbove, minOrder } = site.shopping;
  const discount = couponValue(coupon, subtotal);
  const after = subtotal - discount;
  const delivery = mode === "pickup" || subtotal === 0 || subtotal >= freeDeliveryAbove ? 0 : deliveryFee;
  return {
    subtotal,
    savings: Math.max(0, mrpTotal - subtotal) + discount,
    discount,
    delivery,
    total: after + delivery,
    toFree: mode === "delivery" && subtotal > 0 ? Math.max(0, freeDeliveryAbove - subtotal) : 0,
    belowMin: mode === "delivery" ? Math.max(0, minOrder - subtotal) : 0,
  };
}
